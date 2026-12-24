const assert = require('node:assert/strict');
const { verifyProject } = require('./activity-action-semantics.cjs');

module.exports = async session => {
  const { generate, exportData, evaluate, undo, redo } = session;
  const names = ['iStart', 'iOuter', 'iMiddle', 'iInner'];
  assert.equal(await generate('([activityFinal]: ' + names.join(' . ') + ' . 0)'), null);
  const base = await exportData('entry-base');
  const actions = names.map(name => base.nodes.find(n => n.interaction === name).id);
  const start = base.nodes.find(n => n.type === 'initial').id;
  const end = base.nodes.find(n => n.type === 'activityFinal').id;
  const chain = [start, ...actions, end];
  const groups = [];
  function check(doc, depth) {
    assert.deepEqual(doc.nodes.filter(n => n.type === 'initial').map(n => n.id), [start]);
    assert.deepEqual(doc.nodes.filter(n => n.type === 'activityFinal').map(n => n.id), [end]);
    assert.equal(doc.edges.length, chain.length - 1);
    for (const [i, to] of chain.slice(1).entries()) {
      assert.ok(doc.edges.some(e => e.from === chain[i] && e.to === to && e.kind === 'control'), to);
    }
    assert.equal((doc.hierarchies || []).length, depth);
    for (let i = 0; i < depth; i++) {
      const h = doc.hierarchies.find(x => x.id === groups[i]);
      assert.equal(h.parentId, groups[i - 1] ?? null);
      assert.equal(h.entryNode, actions[i + 1]);
      const members = new Set(h.memberNodes);
      assert.deepEqual(members, new Set([...actions.slice(i + 1), end]));
      assert.deepEqual(h.childIds, i + 1 < depth ? [groups[i + 1]] : []);
      assert.deepEqual(doc.edges.filter(e => !members.has(e.from) && members.has(e.to))
        .map(e => [e.from, e.to]), [[actions[i], h.entryNode]]);
    }
  }
  check(base, 0);
  for (const id of actions.slice(1)) {
    await evaluate(id => {
      const node = document.querySelector('.activity-workspace .node-hit[data-id="' + id + '"]');
      const { x, y, width, height } = node.getBoundingClientRect();
      node.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true,
        clientX: x + width / 2, clientY: y + height / 2 }));
      document.querySelector('.activity-workspace .hierarchy-menu button').click();
    }, id);
    const doc = await exportData('entry-' + id);
    groups.push(doc.hierarchies.find(h => h.entryNode === id).id);
    check(doc, groups.length);
  }
  await undo();
  check(await exportData('entry-undo'), 2);
  await redo();
  const current = await exportData('entry-redo');
  check(current, 3);
  await verifyProject(session, current, 'entry', doc => {
    check(doc, 3);
    for (const edge of base.edges) {
      assert.equal(doc.edges.find(e => e.id === edge.id)?.to, edge.to);
    }
  });
};
