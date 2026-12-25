import { expect, it } from 'vitest';
import { loadActivityLib } from './loadActivityLib.js';
const bridge = loadActivityLib('uml-bridge.js');
const { geometry, renderer } = bridge.PrettyAD;

it.each([-6, 6])('routes near-centred arms outside both diamonds at offset %i', offset => {
  const decision = { shape:'diamond', w:28, h:28, x:100, y:100 };
  const action = { shape:'roundrect', w:96, h:40, x:100+offset, y:180 };
  const merge = { ...decision, y:260 };
  const down = geometry.autoRoute(decision,action);
  const up = geometry.autoRoute(action,merge);
  expect(down[0]).toEqual([100,114]);
  expect(down[1][1]).toBeGreaterThan(114);
  expect(up.at(-1)).toEqual([100,246]);
  expect(up.at(-2)[1]).toBeLessThan(246);
});

it('separates the exception name and typed input pin on a horizontal track', () => {
  const edge = { kind:'exception', targetPin:'catch', points:[[0,80],[200,80]],
    lightning:[100,80], label:'PaymentError' };
  const [name] = renderer.edgeLabels(edge);
  expect(name.y).toBeLessThan(80 - 11 - bridge.PrettyAD.STYLE.labelSize);
  const bounds = geometry.bounds({nodes:[],edges:[edge]});
  expect(bounds.t).toBeLessThanOrEqual(name.y - bridge.PrettyAD.STYLE.labelSize);
});
