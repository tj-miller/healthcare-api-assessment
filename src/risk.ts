import type { Patient } from "./types.js";
import { parseBloodPressure, toNumberOrNull } from "./validators.js";

export interface RiskResult {
  patientId: string;
  bpScore: number;
  tempScore: number;
  ageScore: number;
  totalRisk: number;
  hasFever: boolean;
  hasDataQualityIssue: boolean;
  issues: string[];
}

export function scoreBloodPressure(bp: unknown): {
  score: number;
  issue?: string;
} {
  const parsed = parseBloodPressure(bp);
  if (!parsed) return { score: 0, issue: "Invalid blood pressure" };

  const { systolic, diastolic } = parsed;

  const sysScore = (() => {
    if (systolic < 120) return 0;
    if (systolic >= 120 && systolic <= 129) return 1;
    if (systolic >= 130 && systolic <= 139) return 2;
    return 3;
  })();

  const diaScore = (() => {
    if (diastolic < 80) return 0;
    if (diastolic >= 80 && diastolic <= 89) return 2;
    return 3;
  })();

  const score = Math.max(sysScore, diaScore);
  return { score };
}

export function scoreTemperature(temp: unknown): {
  score: number;
  hasFever: boolean;
  issue?: string;
} {
  const n = toNumberOrNull(temp);
  if (n === null)
    return { score: 0, hasFever: false, issue: "Invalid/Missing temperature" };

  if (n <= 99.5) return { score: 0, hasFever: false };
  if (n >= 99.6 && n <= 100.9) return { score: 1, hasFever: true };
  if (n >= 101.0) return { score: 2, hasFever: true };

  return { score: 0, hasFever: false };
}

export function scoreAge(age: unknown): { score: number; issue?: string } {
  const n = toNumberOrNull(age);
  if (n === null) return { score: 0, issue: "Invalid/Missing age" };

  if (n < 40) return { score: 0 };
  if (n >= 40 && n <= 65) return { score: 1 };
  if (n > 65) return { score: 2 };

  return { score: 0 };
}

export function computeRisk(patient: Patient): RiskResult {
  const patientId = patient.patient_id;

  const issues: string[] = [];

  const bp = scoreBloodPressure(patient.blood_pressure);
  if (bp.issue) issues.push(bp.issue);

  const temp = scoreTemperature(patient.temperature);
  if (temp.issue) issues.push(temp.issue);

  const age = scoreAge(patient.age);
  if (age.issue) issues.push(age.issue);

  const totalRisk = bp.score + temp.score + age.score;

  return {
    patientId,
    bpScore: bp.score,
    tempScore: temp.score,
    ageScore: age.score,
    totalRisk,
    hasFever: temp.hasFever,
    hasDataQualityIssue: issues.length > 0,
    issues,
  };
}
