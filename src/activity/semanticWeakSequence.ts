import { parseProcess, type ProcessNode } from '../conversion/processLanguage';
import { contextIdentity } from './semanticDocument';
import type { ActivityEditorInput } from './semanticIntegration';

const record = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v);

function requireSeq(ok: unknown, message: string): asserts ok {
  if (!ok) throw Error('Weak sequence: ' + message);
}

// AD-local input. Indices identify occurrences in source order, even for repeated symbols.
export function weakSequencePlan(root: ProcessNode, supplied: unknown) {
  requireSeq(root.kind === 'seq' && root.children.length >= 2, 'expected a seq expression');
  requireSeq(Array.isArray(supplied), 'provide an explicit dependency list');
  const actions: { id: string; interaction: string; start: number; end: number; operand: number }[] = [];
  const flows: { id: string; from: string; to: string; kind: 'control' }[] = [];
  const connect = (from: string, to: string) => {
    flows.push({ id: 'flow-' + from + '-' + to, from, to, kind: 'control' });
  };
  const operands = root.children.map((operand, index) => {
    const members: string[] = [];
    const visit = (n: ProcessNode): void => {
      if (n.kind === 'group') return visit(n.children[0]);
      if (n.kind === 'strict') {
        n.children.forEach((child, i) => {
          if (i === n.children.length - 1 && child.kind === 'marker' && child.operator.text === 'C') return;
          visit(child);
        });
        return;
      }
      requireSeq(n.kind === 'interaction' && !n.children.length && !n.details?.length,
        'only actions and grouped strict action chains are supported');
      const id = 'usage-' + n.span.start.offset;
      actions.push({ id, interaction: n.operator.text, start: n.span.start.offset, end: n.span.end.offset, operand: index });
      if (members.length) connect(members[members.length - 1], id);
      members.push(id);
    };
    visit(operand);
    requireSeq(members.length, 'empty operand');
    return { start: operand.span.start.offset, end: operand.span.end.offset, members };
  });
  const dependencies: string[] = [];
  const pairs = new Set<string>();
  for (const pair of supplied) {
    requireSeq(Array.isArray(pair) && pair.length === 2 && pair.every(Number.isSafeInteger),
      'expected [from, to] occurrence indices');
    const from = actions[pair[0]], to = actions[pair[1]];
    requireSeq(from && to && from.operand < to.operand, 'dependencies must point to a later operand');
    const key = pair.join(':');
    requireSeq(!pairs.has(key), 'duplicate dependency');
    pairs.add(key);
    connect(from.id, to.id);
    dependencies.push(flows[flows.length - 1].id);
  }
  const sequence = { operator: 'seq', operands, dependencies, occurrences: actions };
  return { actions, flows, sequence };
}

export function weakSequenceInput(root: ProcessNode, supplied: unknown, entries: Record<string, unknown>): ActivityEditorInput {
  const { actions, flows, sequence } = weakSequencePlan(root, supplied);
  const nodes = actions.map(({ id, interaction }) => {
    const def = Object.hasOwn(entries, interaction) ? entries[interaction] : undefined;
    requireSeq(def === undefined || typeof def === 'string' || (record(def) &&
      Object.keys(def).every(k => k === 'label') && typeof def.label === 'string'), 'only label overrides are supported');
    return { id, interaction, type: 'action', usageId: id, lane: 'main',
      label: typeof def === 'string' ? def : record(def) ? def.label : interaction };
  });
  return { nodes, edges: flows, lanes: [{ id: 'main', name: '', implicit: true }], meta: { weakSequence: sequence } };
}

export function verifyWeakSequence(graph: ActivityEditorInput, source: string, contextKey: string) {
  const stored = graph.meta?.weakSequence;
  if (stored === undefined && !contextKey.includes('"weakSequence"')) return;
  const supplied = JSON.parse(contextKey)?.options?.weakSequence;
  if (stored === undefined && supplied === undefined) return;
  const { ast } = parseProcess(source);
  requireSeq(ast, 'missing source');
  const plan = weakSequencePlan(ast, supplied);
  requireSeq(contextIdentity(plan.sequence) === contextIdentity(stored), 'operand boundaries changed');
  const nodes = new Map(graph.nodes.map(n => [n.id, n]));
  const edges = new Map(graph.edges.map(e => [e.id, e]));
  requireSeq(nodes.size === plan.actions.length && edges.size === plan.flows.length, 'unexpected action or flow');
  for (const action of plan.actions) {
    const n = nodes.get(action.id);
    requireSeq(n?.type === 'action' && n.interaction === action.interaction && n.usageId === action.id, 'lost occurrence');
  }
  for (const flow of plan.flows) {
    const edge = edges.get(flow.id);
    requireSeq(edge?.kind === 'control' && edge.from === flow.from && edge.to === flow.to, 'dependency changed');
  }
}
