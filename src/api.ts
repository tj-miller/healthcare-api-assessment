import type { PatientsResponse, Patient } from "./types.js";

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

function backoffMs(attempt: number) {
  const base = 400 * Math.pow(2, attempt);
  const jitter = Math.floor(Math.random() * 150);
  return base + jitter;
}

export class ApiClient {
  constructor(private baseUrl: string, private apiKey: string) {}

  private headers() {
    return {
      "x-api-key": this.apiKey,
      "content-type": "application/json",
    };
  }

  async fetchJsonWithRetry<T>(
    url: string,
    init?: RequestInit,
    maxRetries = 4
  ): Promise<T> {
    let lastErr: unknown;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const res = await fetch(url, {
          ...init,
          headers: {
            ...this.headers(),
            ...(init?.headers ?? {}),
          },
        });

        if (!res.ok) {
          if ([429, 500, 503].includes(res.status) && attempt < maxRetries) {
            await sleep(backoffMs(attempt));
            continue;
          }
          const text = await res.text().catch(() => "");
          throw new Error(`HTTP ${res.status} ${res.statusText} :: ${text}`);
        }

        return (await res.json()) as T;
      } catch (err) {
        lastErr = err;
        if (attempt < maxRetries) {
          await sleep(backoffMs(attempt));
          continue;
        }
        throw err;
      }
    }

    throw lastErr ?? new Error("Unknown error");
  }

  async getPatientsPage(
    page: number,
    limit: number
  ): Promise<PatientsResponse> {
    const url = new URL(this.baseUrl.replace(/\/$/, "") + "/patients");
    url.searchParams.set("page", String(page));
    url.searchParams.set("limit", String(limit));

    return this.fetchJsonWithRetry<PatientsResponse>(url.toString(), {
      method: "GET",
    });
  }

  async getAllPatients(limit = 20): Promise<Patient[]> {
    const patients: Patient[] = [];
    let page = 1;

    while (true) {
      const resp = await this.getPatientsPage(page, limit);

      if (Array.isArray(resp.data)) {
        patients.push(...resp.data);
      }

      const p = resp.pagination;
      const hasNext =
        typeof p?.hasNext === "boolean"
          ? p.hasNext
          : typeof p?.totalPages === "number"
          ? page < p.totalPages
          : resp.data?.length
          ? resp.data.length === limit
          : false;

      if (!hasNext) break;

      page += 1;

      await sleep(120);
    }

    return patients;
  }

  async submitAssessment(payload: unknown): Promise<unknown> {
    const url = this.baseUrl.replace(/\/$/, "") + "/submit-assessment";
    return this.fetchJsonWithRetry(url, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }
}
