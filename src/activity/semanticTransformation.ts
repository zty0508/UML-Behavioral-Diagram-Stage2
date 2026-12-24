export interface TransformationBehavior {
  reference: string;
  sourceType: string;
  resultType: string;
}

export function validTransformation(value: unknown): value is TransformationBehavior | undefined {
  if (value === undefined) return true;
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const binding = value as Record<string, unknown>;
  return Object.keys(binding).length === 3 && [binding.reference, binding.sourceType, binding.resultType]
    .every(part => typeof part === 'string' && !!part.trim());
}

// Retain annotations owned by the other flow features when editing this flow.
export const preservedFlowFields = ['selectionBehavior', 'weight', 'probability'] as const;
export type PreservedFlowAnnotations = Partial<Record<typeof preservedFlowFields[number], unknown>>;

export function preservedFlowAnnotations(edge: Record<string, unknown> | PreservedFlowAnnotations): PreservedFlowAnnotations {
  return Object.fromEntries(preservedFlowFields.filter(key => edge[key] !== undefined).map(key => [key, edge[key]]));
}
