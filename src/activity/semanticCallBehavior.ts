// Parameter identity belongs to the target process and direction, not the displayed pin name.
type Pin = { parameterId?: unknown; direction?: string; dir?: string };
const text = (s: unknown): s is string => typeof s === 'string' && !!s.trim();

export function validCallBindings(kind: unknown, target: unknown, pins: readonly Pin[]) {
  const seen = new Set<string>();
  for (const pin of pins) {
    if (pin.parameterId === undefined) continue;
    if (kind !== 'call' || !text(target) || !text(pin.parameterId)) return false;
    const key = (pin.direction ?? pin.dir) + ':' + pin.parameterId.trim();
    if (seen.has(key)) return false;
    seen.add(key);
  }
  return true;
}

type Spec = string | { name: string; parameterId?: string };
type Definitions = Record<string, { inputs?: Spec[]; outputs?: Spec[] } | string>;

export function callParameters(context: { interactions?: Definitions } & Record<string, unknown>,
  target: string, direction: string): string[] {
  const definitions = context.interactions ?? context as Definitions;
  const entry = definitions[target];
  if (!entry || typeof entry === 'string') return [];
  const specs = direction === 'in' ? entry.inputs : entry.outputs;
  return (specs ?? []).map(spec => typeof spec === 'string'
    ? spec.split(':')[0].trim() : spec.parameterId ?? spec.name.trim());
}
