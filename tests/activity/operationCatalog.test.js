import {it,expect} from 'vitest';
import {loadActivityLib} from './loadActivityLib';
import {generateActivityProjection,verifyActivityPreview} from '../../src/activity/semanticIntegration';
import {editData} from '../../src/activity/semanticData';
import {saveActivity,restoreActivity,freshActivity} from '../../src/activity/semanticPersistence';
import sample from './operationCase.cjs';
const uml=loadActivityLib('uml-bridge.js'),model=loadActivityLib('model.js');
const generate=(project=sample)=>generateActivityProjection(project,'smart',uml);
it('resolves shared operations and keeps receiver overrides local',()=>{
  const {input,projection}=generate();
  const doc=model.prepare(input).doc;
  const [a,b,c]=doc.nodes.filter(n=>n.invocation);
  expect(a.invocation).toMatchObject({operation:'read',signature:'Sensor.read(channel)',receiverTypeId:'B2',receiverRoleId:'left',operationRefId:'OP1'});
  expect(b.invocation.receiverRoleId).toBe('right');
  expect(c.invocation.kind).toBe('behavior');
  b.invocation.receiverRoleId='left';
  const saved=restoreActivity(JSON.parse(JSON.stringify(saveActivity(model.serialize(doc),editData(projection,doc)))),uml);
  for(const mode of ['smart','structured']){
    const fresh=model.prepare(freshActivity(saved,mode,uml)).doc;
    verifyActivityPreview(fresh,saved);
    expect(fresh.nodes.find(n=>n.id===b.id).invocation).toEqual(b.invocation);
  }
});
it.each(['signature','operationRefId','receiverTypeId','receiverRoleId','operation'])('rejects incompatible %s',key=>{
  const {input,projection}=generate();
  input.nodes.find(n=>n.invocation).invocation[key]='wrong';
  expect(()=>editData(projection,input)).toThrow(key);
});
it('rejects a missing site',()=>{
  const p=structuredClone(sample);
  p.context.interactions.i1.librarySiteId='missing';
  expect(()=>generate(p)).toThrow('librarySiteId');
});
