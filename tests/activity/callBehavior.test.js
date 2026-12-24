import { readFileSync } from 'node:fs';
import { it, expect } from 'vitest';
import { loadActivityLib } from './loadActivityLib';
import { generateActivityProjection } from '../../src/activity/semanticIntegration';
import { editData } from '../../src/activity/semanticData';
import { saveActivity, restoreActivity, freshActivity } from '../../src/activity/semanticPersistence';
import { applyActivityTransaction, createActivitySemanticDocument } from '../../src/activity/semanticEditing';

const uml = loadActivityLib('uml-bridge.js');
const model = loadActivityLib('model.js');
const context = {
  definitions: { Pay: { kind: 'AD', source: 'iWork . C' } },
  interactions: { Pay: { label: 'Payment', inputs: [{ name: 'ticket', parameterId: 'order', type: 'Order' }],
    outputs: ['receipt : Receipt'] } },
};
const call = doc => doc.nodes.find(n => n.type === 'call');
const generate = () => generateActivityProjection({ name: 'Calls', source: 'ref Pay', context }, 'smart', uml);

it('preserves the call target and parameter IDs independently of pin names and geometry', () => {
  const { input, projection } = generate();
  expect(projection.path).toBe('data');
  const { doc } = model.prepare(input);
  const node = call(doc);
  expect(node.ref).toBe('Pay');
  expect(node.pins.map(p => p.parameterId)).toEqual(['order', 'receipt']);
  node.pins[0].name = 'local';
  node.label = 'Local label';
  const saved = JSON.parse(JSON.stringify(saveActivity(model.serialize(doc), editData(projection, doc))));
  for (const mode of ['smart','structured']) {
    const rebuilt = model.prepare(freshActivity(restoreActivity(saved), mode, uml)).doc;
    expect(call(rebuilt)).toMatchObject({ id: node.id, ref: 'Pay', label: 'Local label', pins: node.pins });
    expect(uml.exportSVG(model.toDrawing(rebuilt), 'Call')).toContain('data-rake="true"');
  }
  for (const graph of [saved, saved.activityData.graph]) call(graph).pins[0].parameterId = 'receipt';
  expect(() => restoreActivity(saved)).toThrow(/parameter/);
});

it('preserves unparameterized refs and binds repeated calls independently', () => {
  const bare = uml.fromProcessAlgebra('ref A', {}, 'smart');
  expect(call(bare).ref).toBe('A');
  const input = uml.fromProcessAlgebra('ref Pay >> ref Pay', context, 'structured');
  const [first, second] = input.nodes.filter(n => n.type === 'call');
  expect(first.pins[0].id).not.toBe(second.pins[0].id);
  delete first.pins[0].parameterId;
  expect(second.pins[0].parameterId).toBe('order');
});

it('rejects duplicate bindings and retargeting a bound semantic call', () => {
  const node = { id: 'call', kind: 'call', processReference: { processId: 'Pay', label: 'Payment' },
    pins: [{ id: 'p', direction: 'in', name: 'item', parameterId: 'order' }] };
  const start = applyActivityTransaction(createActivitySemanticDocument(), [{ type: 'create-node', node }]);
  expect(start.ok).toBe(true);
  const run = edit => applyActivityTransaction(start.document, [edit]);
  expect(run({ type: 'create-pin', nodeId: 'call', pin: { ...node.pins[0], id: 'q', name: 'other' } }).ok).toBe(false);
  expect(run({ type: 'rebind-process', nodeId: 'call', processReference: { processId: 'B', label: 'New' } }).ok).toBe(false);
  expect(run({ type: 'rename-pin', pinId: 'p', name: 'local' }).document.nodes[0].pins[0].parameterId).toBe('order');
});

it('keeps expansion edges on their input/output pins and accepts older files without parameter IDs', () => {
  const { processAlgebra: source, context } = JSON.parse(readFileSync('docs/ghip/scenario-d/reference.json', 'utf8'));
  const { input, projection } = generateActivityProjection({ name: 'Expansion', source, context }, 'smart', uml);
  const { doc } = model.prepare(input);
  const [a, b] = call(doc).pins;
  expect([a.parameterId, b.parameterId]).toEqual(['item', 'result']);
  expect(doc.edges.some(e => e.targetPin === a.id)).toBe(true);
  expect(doc.edges.some(e => e.sourcePin === b.id)).toBe(true);
  const legacy = JSON.parse(JSON.stringify(saveActivity(model.serialize(doc), projection)));
  for (const graph of [legacy, legacy.activityData.graph]) {
    for (const pin of call(graph).pins) delete pin.parameterId;
  }
  const reopened = freshActivity(restoreActivity(legacy), 'structured', uml);
  expect(call(reopened).pins.map(p => p.id)).toEqual([a.id, b.id]);
  expect(call(reopened).ref).toBe('ProcessOrder');
});
