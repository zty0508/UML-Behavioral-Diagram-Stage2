const assert = require('node:assert/strict');
const { readdirSync, readFileSync } = require('node:fs');
const { join } = require('node:path');

module.exports = async ({ command, evaluate, selectNode, setField, scope, prop, click,
  undo, redo, exportData, download, waitFor, attach, tab, state, artifacts }) => {
  const source = 'iA seq iB seq iA seq iD';
  const context = { options: { weakSequence: [[0,2],[1,3]] } };
  await click(scope + '[data-action=process-algebra]');
  const sample = await evaluate(() => {
    const select = document.querySelector('#pa-example');
    select.value = 'weak-sequence';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    document.querySelector('input[name=pa-layout][value=smart]').checked = true;
    return [document.querySelector('#pa-source').value, JSON.parse(document.querySelector('#pa-context').value)];
  });
  assert.deepEqual(sample, [source, context]);
  await click(scope + '#pa-load');
  await waitFor('weak diagram', async () => (await state()).projectionPath === 'data');
  const initial = await exportData('initial');
  const ids = initial.nodes.map(n => n.id);
  assert.equal(ids.length, 4);
  const check = async name => {
    const doc = await exportData(name);
    const graph = doc.activityData.graph;
    assert.deepEqual(graph.meta.weakSequence, initial.activityData.graph.meta.weakSequence);
    assert.deepEqual(graph.edges.map(e => [e.from,e.to]), [[ids[0],ids[2]],[ids[1],ids[3]]]);
    assert.deepEqual(doc.nodes.map(n => n.label), ['iA','iB','Local','iD']);
    assert.equal(doc.meta.source.processAlgebra, source);
    const svg = readFileSync(await download('export-svg', '.svg', name), 'utf8');
    assert.ok(svg.includes('Local') && !svg.includes('NaN'));
  };
  await selectNode(ids[2]);
  assert.ok(await evaluate(() => document.querySelector('[data-weak-sequence]').textContent.includes('Operand 3')));
  await setField(prop('label'), 'Local');
  await undo();
  assert.equal((await exportData('undo')).nodes[2].label, 'iA');
  await redo();
  await check('edited');
  const path = await download('export-json', '.json', 'saved');
  const existing = new Set(readdirSync(artifacts));
  await evaluate(() => [...document.querySelectorAll('.app-header button')].find(b => b.textContent === 'Save Project').click());
  const project = await waitFor('project download', () => readdirSync(artifacts)
    .find(name => !existing.has(name) && name.endsWith('.json')));
  for (const [name, file, selector] of [
    ['reopened', path, scope + '#file-input'],
    ['project', join(artifacts, project), 'input[aria-label="Open File (Smart)"]'],
  ]) {
    const { browserContextId } = await command('Target.createBrowserContext', {}, null);
    const target = await command('Target.createTarget', { url: 'about:blank', browserContextId }, null);
    await attach(target.targetId);
    await command('Browser.setDownloadBehavior', { browserContextId, behavior: 'allow', downloadPath: artifacts }, null);
    await command('Page.addScriptToEvaluateOnNewDocument', { source: 'window.confirm = () => true;' });
    await command('Page.navigate', { url: process.env.GHIP_ACTIVITY_URL || 'http://127.0.0.1:5187/' });
    await waitFor('startup', async () => (await state())?.nodes.length);
    await tab('Activity Diagram');
    const { root } = await command('DOM.getDocument');
    const { nodeId } = await command('DOM.querySelector', { nodeId: root.nodeId, selector });
    await command('DOM.setFileInputFiles', { nodeId, files: [file] });
    await waitFor('reopened', () => evaluate(() => document.querySelector('#canvas').textContent.includes('Local')));
    await check(name);
  }
  for (const layout of ['smart', 'structured']) {
    await evaluate(mode => { document.querySelector('#fresh-layout').value = mode; }, layout);
    await click(scope + '[data-action=fresh-projection]');
    assert.ok(await evaluate(mode => document.querySelector('.activity-workspace #toast').textContent.endsWith(mode), layout));
    await check(layout);
  }
};
