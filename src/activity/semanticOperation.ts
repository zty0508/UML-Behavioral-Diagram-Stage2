import {readLibrary, type RecordData} from '../shared/libraries/model';

type Row = Record<string, unknown>;
function requireBinding(ok: unknown, field: string): asserts ok {
  if (!ok) throw Error('Invalid operation binding: ' + field);
}

// Only explicit site links opt in. Older projects may use external, unresolved IDs.
export function bindOperations(context: Row, nodes: Row[], generate = false) {
  if (context.operationLibrary === undefined) return;
  const library = readLibrary(context.operationLibrary);
  const structure = new Map(library.structure.map(row => [row.id, row]));
  const sites = new Map(library.usages.flatMap(usage =>
    (usage.sites as RecordData[]).map(site => [site.id, {site, usage}] as const)));
  for (const node of nodes) {
    const definition = (context.interactions as Record<string, Row>)?.[String(node.interaction)];
    if (!definition || definition.librarySiteId === undefined) continue;
    const link = sites.get(String(definition.librarySiteId));
    requireBinding(link && typeof definition.librarySiteId === 'string', 'librarySiteId');
    const shared = library.interactions.find(i => i.id === link.usage.interactionId);
    const op = structure.get(String(shared?.operationRefId));
    requireBinding(shared && op?.kind === 'operation' && op.id === shared.operationRefId &&
      op.name && op.name === shared.operation, 'operationRefId');
    const owner = structure.get(String(op.ownerId));
    requireBinding(owner && owner.id === op.ownerId && owner.name, 'ownerId');
    const signature = shared.signature;
    requireBinding(typeof signature === 'string' && signature.endsWith(')') &&
      [op.name, owner.name + '.' + op.name].some(name => signature.startsWith(name + '(')) &&
      (op.signature === undefined || op.signature === signature), 'signature');
    const call = node.invocation as Row;
    requireBinding(call?.kind === 'operation', 'invocation');
    const expected = {operation: op.name, operationRefId: op.id, signature, receiverTypeId: owner.id};
    for (const [key, value] of Object.entries(expected)) {
      if (generate && call[key] === undefined) call[key] = value;
      requireBinding(call[key] === value, key);
    }
    const roleId = (link.site.bindings as Row)?.roleId;
    if (generate && call.receiverRoleId === undefined) call.receiverRoleId = roleId;
    const role = structure.get(String(call.receiverRoleId));
    requireBinding(role && role.id === call.receiverRoleId && role.typeId === owner.id &&
      role.kind !== 'operation', 'receiverRoleId');
  }
}
