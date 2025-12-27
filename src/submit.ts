import type { AlertLists } from "./types.js";
import { ApiClient } from "./api.js";

export async function submitAlerts(client: ApiClient, alerts: AlertLists) {
  return client.submitAssessment(alerts);
}
