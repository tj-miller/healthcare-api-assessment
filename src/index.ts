import "dotenv/config";
import { ApiClient } from "./api.js";
import type { AlertLists } from "./types.js";
import { computeRisk } from "./risk.js";
import { submitAlerts } from "./submit.js";

function env(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var: ${name}`);
  return v;
}

function uniqueSorted(ids: string[]): string[] {
  return Array.from(new Set(ids)).sort();
}

async function main() {
  const baseUrl = env("API_BASE_URL");
  const apiKey = env("API_KEY");

  const client = new ApiClient(baseUrl, apiKey);

  const patients = await client.getAllPatients(20);

  const highRisk: string[] = [];
  const fever: string[] = [];
  const dataIssues: string[] = [];

  for (const p of patients) {
    if (!p || typeof p.patient_id !== "string") continue;

    const r = computeRisk(p);

    if (r.totalRisk >= 4) highRisk.push(r.patientId);
    if (r.hasFever) fever.push(r.patientId);
    if (r.hasDataQualityIssue) dataIssues.push(r.patientId);
  }

  const alerts: AlertLists = {
    high_risk_patients: uniqueSorted(highRisk),
    fever_patients: uniqueSorted(fever),
    data_quality_issues: uniqueSorted(dataIssues),
  };

  //get vars and display
  console.log("highRiskPatients: ", alerts.high_risk_patients.length);
  console.log("feverPatients: ", alerts.fever_patients.length);
  console.log("dataQualityIssues: ", alerts.data_quality_issues.length);

  const resp = await submitAlerts(client, alerts);
  console.log("response: ");
  console.dir(resp, { depth: null });
}

main().catch((err) => {
  console.error("error:", err);
  process.exit(1);
});
