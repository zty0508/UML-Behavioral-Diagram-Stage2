export interface Transformation {
  behaviorId: string;
  sourceType: string;
  resultType: string;
}

export function validTransformation(value: unknown): value is Transformation | undefined {
  if (value === undefined) return true;
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).length !== 3) return false;
  return ['behaviorId', 'sourceType', 'resultType'].every(key => {
    const field = (value as Record<string, unknown>)[key];
    return Object.prototype.hasOwnProperty.call(value, key) && typeof field === 'string' && !!field.trim();
  });
}

export function transformationFields(value: unknown) {
  if (!validTransformation(value)) throw Error('Invalid object flow transformation');
  if (!value) return {};
  const { behaviorId, sourceType, resultType } = value;
  return { transformation: { behaviorId, sourceType, resultType } };
}
