const assert = require('node:assert/strict');
const { readdirSync, readFileSync } = require('node:fs');
const { join } = require('node:path');

module.exports = async ({ command, evaluate, generate, selectEdge, scope, prop, click,
  undo, redo, exportData, download, waitFor, attach, tab, state, artifacts }) => {
  const source = '((i1 . C) alt [yes,else] (i2 . C)) >> ((i3 . C) alt [ok,else] (i4 . C))';
  assert.equal(await generate(source, 'smart'), null);
  const [first, second] = (await exportData('base')).nodes.filter(n => n.type === 'decision');
  const dataBindings = {
    nodes: ['left','right'].map(id => ({ id, type: 'object', label: id })),
    edges: [{ id: 'extra', from: 'left', to: first.id, decisionInput: true }],
  };
  assert.equal(await generate(source, 'smart', { options: { dataBindings } }), null);
  const choose = (key, value) => evaluate((selector, value) => {
    const select = document.querySelector(selector);
    select.value = value;
    if (select.value !== value) throw Error(value);
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }, prop(key), value);
  const check = async (name, target = second.id) => {
    const doc = await exportData(name);
    for (const graph of [doc, doc.activityData.graph]) {
      const inputs = graph.edges.filter(e => e.decisionInput);
      assert.deepEqual(inputs.map(e => [e.id, e.kind, e.from, e.to]), [['extra','object','right',target]]);
    }
    const svg = readFileSync(await download('export-svg', '.svg', name), 'utf8');
    assert.ok(svg.includes('decisionInputFlow'));
  };
  await selectEdge('extra');
  await choose('from', 'right');
  await check('source', first.id);
  await choose('to', second.id);
  await check('target');
  await undo();
  await check('undo', first.id);
  await redo();
  await check('redo');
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
    await waitFor('reopened', () => evaluate(() => document.querySelector('#canvas').textContent.includes('right')));
    await check(name);
  }
  for (const layout of ['smart', 'structured']) {
    await evaluate(mode => { document.querySelector('#fresh-layout').value = mode; }, layout);
    await click(scope + '[data-action=fresh-projection]');
    assert.ok(await evaluate(mode => document.querySelector('.activity-workspace #toast').textContent.endsWith(mode), layout));
    await check(layout);
  }
};
