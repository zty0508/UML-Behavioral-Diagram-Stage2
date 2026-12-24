import {it, expect} from 'vitest';
import {loadActivityLib} from './loadActivityLib';
import {generateActivityProjection} from '../../src/activity/semanticIntegration';
import {editData} from '../../src/activity/semanticData';
import {restoreActivity, saveActivity} from '../../src/activity/semanticPersistence';
import example from '../../examples/group-c-libraries/LibraryExample.json';

const uml=loadActivityLib('uml-bridge.js'), model=loadActivityLib('model.js');
function station() {
  const library=structuredClone(example);
  library.structure.push({...library.structure.find(o=>o.id==='OP1'),id:'OP2'});
  const p=library.processes[1];
  return generateActivityProjection({source:p.expression,context:{library,processId:p.id,interactions:{}}},'smart',uml);
}
const middle=graph=>graph.nodes.find(n=>n.usageId==='S2');
it.each([
  ['signature','Sensor.read(other)'],['operation','write'],['operationRefId','OP2'],
  ['receiverRoleId',undefined],['receiverRoleId','enabled']
])('blocks inconsistent shared operation field %s', (key,value)=>{
  const {input,projection}=station();
  middle(input).invocation[key]=value;
  expect(()=>editData(projection,input)).toThrow(/operation|receiver/i);
});
it('rejects matching diagram and graph edits that disagree with the shared signature',()=>{
  const {input,projection}=station();
  const saved=JSON.parse(JSON.stringify(saveActivity(model.serialize(model.prepare(input).doc),projection)));
  for(const graph of [saved,saved.activityData.graph]) middle(graph).invocation.signature='Sensor.write()';
  expect(()=>restoreActivity(saved,uml)).toThrow(/signature/i);
});
it('keeps the S2 override separate from S1, S3 and the library',()=>{
  const {input,projection}=station();
  middle(input).invocation.receiverRoleId='left';
  const next=editData(projection,input);
  expect(next.graph.nodes.filter(n=>n.libraryBinding).map(n=>n.invocation.receiverRoleId)).toEqual(['left','left','left']);
  expect(JSON.parse(next.contextKey).library.usages[1].sites[0].bindings.roleId).toBe('right');
});
