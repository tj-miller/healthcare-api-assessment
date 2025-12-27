export function isNonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

export function toNumberOrNull(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string") {
    const trimmed = v.trim();
    if (!trimmed) return null;

    //reject non-numerics
    const num = Number(trimmed);
    if (Number.isFinite(num)) return num;

    const parsed = parseFloat(trimmed);
    if (Number.isFinite(parsed)) return parsed;

    return null;
  }
  return null;
}

export function parseBloodPressure(
  bp: unknown
): { systolic: number; diastolic: number } | null {
  if (typeof bp !== "string") return null;
  const s = bp.trim();
  if (!s) return null;

  const parts = s.split("/");
  if (parts.length !== 2) return null;

  const sys = toNumberOrNull(parts[0]);
  const dia = toNumberOrNull(parts[1]);
  if (sys === null || dia === null) return null;
  if (sys <= 0 || dia <= 0) return null;

  return { systolic: sys, diastolic: dia };
}
