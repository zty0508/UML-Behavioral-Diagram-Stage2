import { expect, it } from 'vitest';
import { loadActivityLib } from './loadActivityLib';
import { checkProcessDocument } from '../../src/conversion/processDocument';
import { generateActivityProjection } from '../../src/activity/semanticIntegration';
import { editData } from '../../src/activity/semanticData';
import { saveActivity, restoreActivity, freshActivity } from '../../src/activity/semanticPersistence';

const uml = loadActivityLib('uml-bridge.js');
const model = loadActivityLib('model.js');
const source = 'iA seq iB seq iA seq iD';
function generate(weakSequence, pa = source) {
  return generateActivityProjection({ name: 'Weak', source: pa,
    context: { options: { weakSequence } } }, 'smart', uml);
}

it('retains occurrences and uses exactly the supplied dependencies without a global barrier', () => {
  const { input, projection } = generate([[0, 2], [1, 3]]);
  const { doc } = model.prepare(input);
  const ids = input.nodes.map(n => n.id);
  expect(new Set(ids).size).toBe(4);
  const seq = input.meta.weakSequence;
  expect(seq.operator).toBe('seq');
  expect(seq.operands.map(o => source.slice(o.start, o.end))).toEqual(['iA','iB','iA','iD']);
  doc.nodes.find(n => n.id === ids[2]).label = 'Local';
  const file = JSON.parse(JSON.stringify(saveActivity(model.serialize(doc), editData(projection, doc))));
  const restored = restoreActivity(file, uml);
  for (const layout of ['smart','structured']) {
    const next = model.prepare(freshActivity(restored, layout, uml)).doc;
    expect(next.meta.weakSequence).toEqual(seq);
    expect(next.nodes.map(n => n.type)).toEqual(Array(4).fill('action'));
    expect(next.nodes.find(n => n.id === ids[2]).label).toBe('Local');
    expect(next.edges.map(e => [e.from, e.to])).toEqual([[ids[0],ids[2]], [ids[1],ids[3]]]);
  }
  file.activityData.graph.meta.weakSequence.operands[0].end++;
  file.meta.weakSequence.operands[0].end++;
  expect(() => restoreActivity(file, uml)).toThrow(/boundaries/);
});

it('preserves internal strict flows without serializing independent groups', () => {
  const pa = '(iA . iB . C) seq (iC strict iD)';
  const { input } = generate([[0,3]], pa);
  const seq = input.meta.weakSequence;
  expect(seq.operands.map(o => pa.slice(o.start, o.end))).toEqual(['(iA . iB . C)', '(iC strict iD)']);
  const names = new Map(input.nodes.map(n => [n.id,n.interaction]));
  expect(input.edges.map(e => [names.get(e.from), names.get(e.to)])).toEqual([['iA','iB'],['iC','iD'],['iA','iD']]);
  expect(seq.dependencies).toEqual([input.edges[2].id]);
});

it('distinguishes explicit independence from missing parser evidence', () => {
  expect(checkProcessDocument(source, 'AD').compatible).toBe(false);
  expect(() => generateActivityProjection({name:'Weak',source,context:{}}, 'smart', uml)).toThrow();
  expect(generate([]).input.edges).toEqual([]);
  expect(() => generate([], 'iA strict iB')).toThrow();
  expect(() => generate([], '(iA alt iB) seq iC')).toThrow();
});

it('rejects invalid dependencies and topology edits', () => {
  for (const invalid of [null, {}, [[0,0]], [[1,0]], [[0,4]], [[0,1],[0,1]], [['0',1]], [[0,1,2]]]) {
    expect(() => generate(invalid)).toThrow();
  }
  const { input, projection } = generate([[0,2]]);
  const { doc } = model.prepare(input);
  doc.edges[0].to = doc.nodes[1].id;
  expect(() => editData(projection, doc)).toThrow(/dependency/);
});
