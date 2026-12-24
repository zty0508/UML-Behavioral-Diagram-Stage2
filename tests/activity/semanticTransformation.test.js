import { dataExample } from '../../src/activity/dataExample';
import { editData } from '../../src/activity/semanticData';
import { expect, it } from 'vitest';
import { loadActivityLib } from './loadActivityLib';
import { generateActivityProjection } from '../../src/activity/semanticIntegration';
import { restoreActivity, saveActivity, freshActivity } from '../../src/activity/semanticPersistence';
import { applyActivityTransaction } from '../../src/activity/semanticEditing';

const uml = loadActivityLib('uml-bridge.js');
const model = loadActivityLib('model.js');
const transformation = { behaviorId: 'convert-1', sourceType: 'A', resultType: 'B' };
function fixture(value) {
  const context = {
    interactions: { iStart: { outputs: ['a'] }, iWork: { inputs: ['b'] } },
    objectFlows: [{ from: 'iStart', fromPin: 'a', to: 'iWork', toPin: 'b',
      rateKind: 'continuous', ...(value && { transformation: value }) }],
  };
  return generateActivityProjection({ name: 'Transform', source: 'iStart . iWork . C', context }, 'smart', uml);
}

it('keeps transformation on the same object edge across save, reopen and fresh layouts', () => {
  const { input, projection } = fixture(transformation);
  const file = JSON.parse(JSON.stringify(saveActivity(model.serialize(model.prepare(input).doc), projection)));
  const restored = restoreActivity(file);
  const edge = restored.document.edges.find(e => e.kind === 'object');
  expect(edge).toMatchObject({ transformation, rateKind: 'continuous' });
  for (const layout of ['smart', 'structured']) {
    const { doc } = model.prepare(freshActivity(restored, layout, uml));
    expect(doc.edges.filter(e => e.transformation)).toEqual([expect.objectContaining({
      id: edge.id, sourcePin: edge.source.pinId, targetPin: edge.target.pinId, transformation,
    })]);
  }
  file.activitySemantic.document.edges.find(e => e.id === edge.id).transformation.sourceType = '';
  expect(() => restoreActivity(file)).toThrow();
});

it('edits legacy edges atomically and rejects control edges', () => {
  const { document } = fixture().projection;
  const edge = document.edges.find(e => e.kind === 'object');
  const edit = { type: 'object-transformation', edgeId: edge.id, transformation };
  const result = applyActivityTransaction(document, [edit]);
  expect(result.ok).toBe(true);
  expect(result.document.edges.find(e => e.id === edge.id)).toEqual({ ...edge, transformation });
  expect(applyActivityTransaction(result.document, [{ ...edit, transformation: undefined }]).document).toEqual(document);
  const control = document.edges.find(e => e.kind === 'control');
  expect(applyActivityTransaction(document, [{ ...edit, edgeId: control.id }]).ok).toBe(false);
  for (const bad of [{}, { ...transformation, behaviorId: ' ' }, { ...transformation, resultType: 42 },
    { ...transformation, unexpected: true }]) {
    expect(applyActivityTransaction(document, [{ ...edit, transformation: bad }]).ok).toBe(false);
  }
  expect(edge.transformation).toBeUndefined();
});

it('preserves transformed data graph edges without changing other edges', () => {
  const { input, projection } = generateActivityProjection({ ...dataExample, source: dataExample.pa }, 'smart', uml);
  const { doc } = model.prepare(input);
  const edge = doc.edges.find(e => e.kind === 'object');
  edge.transformation = transformation;
  const file = JSON.parse(JSON.stringify(saveActivity(model.serialize(doc), editData(projection, doc))));
  for (const layout of ['smart', 'structured']) {
    const rebuilt = model.prepare(freshActivity(restoreActivity(file), layout, uml)).doc;
    expect(rebuilt.edges.filter(e => e.transformation)).toEqual([expect.objectContaining({ id: edge.id, transformation })]);
  }
  file.edges.find(e => e.kind === 'control').transformation = transformation;
  expect(() => restoreActivity(file)).toThrow();
});
