import {it, expect} from 'vitest';
import {loadActivityLib} from './loadActivityLib';
import {generateActivityProjection} from '../../src/activity/semanticIntegration';
import sample from './mixedHandlerParameters.json';

const uml = loadActivityLib('uml-bridge.js');
const {source, context, regionConditions} = sample;
it.each(['smart','structured'])('identifies conflicting handler and data options in %s', layout => {
  const generate = (source,context) => generateActivityProjection({source,context},layout,uml);
  expect(generate('iReview . C',context).projection.path).toBe('data');
  expect(generate(source,{options:{regionConditions}}).projection.path).toBe('handlers');
  for (const key of ['activityDeclaration','dataBindings']) {
    const options = {[key]:context.options[key],regionConditions};
    expect(()=>generate(source,{...context,options})).toThrow(new RegExp(key+'.*regionConditions'));
  }
});
