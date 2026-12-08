/**
 * Minimal local type guards to keep this package offline-installable without
 * a published @moonwitness/types registry artifact.
 */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
