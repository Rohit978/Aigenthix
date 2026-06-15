const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function fetchOverview(start?: string, end?: string) {
  try {
    const url = new URL(`${API_BASE_URL}/api/metrics/summary`);
    if (start) url.searchParams.append("from", start);
    if (end) url.searchParams.append("to", end);
    const resp = await fetch(url.toString());
    if (resp.ok) {
      const data = await resp.json();
      return {
        total_requests: data.total_requests,
        total_cost_usd: data.total_cost,
        avg_latency_ms: data.avg_latency_ms,
        total_input_tokens: data.total_input_tokens,
        total_output_tokens: data.total_output_tokens,
        error_rate_pct: data.error_rate,
        success_rate_pct: data.success_rate,
        active_users: data.active_users,
      };
    }
  } catch (e) {
    console.error("fetchOverview error:", e);
  }
  return null;
}

export async function fetchRequests(page = 1, pageSize = 50) {
  try {
    const resp = await fetch(`${API_BASE_URL}/api/requests?page=${page}&page_size=${pageSize}`);
    if (resp.ok) {
      const data = await resp.json();
      return {
        total: data.total,
        page: data.page,
        items: data.data || [],
        total_pages: data.total_pages,
      };
    }
  } catch (e) {
    console.error("fetchRequests error:", e);
  }
  return null;
}

export async function fetchRecommendations() {
  try {
    const resp = await fetch(`${API_BASE_URL}/api/agent/recommendations`);
    if (resp.ok) return await resp.json();
  } catch (e) {
    console.error("fetchRecommendations error:", e);
  }
  return null;
}

export async function runScan() {
  try {
    const resp = await fetch(`${API_BASE_URL}/api/agent/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    if (resp.ok) return await resp.json();
  } catch (e) {
    console.error("runScan error:", e);
  }
  return null;
}

export async function fetchTrafficOverTime() {
  try {
    const resp = await fetch(`${API_BASE_URL}/api/metrics/traffic-over-time`);
    if (resp.ok) return await resp.json();
  } catch (e) {
    console.error("fetchTrafficOverTime error:", e);
  }
  return null;
}

export async function fetchTokensOverTime() {
  try {
    const resp = await fetch(`${API_BASE_URL}/api/metrics/tokens-over-time`);
    if (resp.ok) return await resp.json();
  } catch (e) {
    console.error("fetchTokensOverTime error:", e);
  }
  return null;
}

export async function fetchCostByProvider() {
  try {
    const resp = await fetch(`${API_BASE_URL}/api/metrics/cost-by-provider`);
    if (resp.ok) return await resp.json();
  } catch (e) {
    console.error("fetchCostByProvider error:", e);
  }
  return null;
}

export async function fetchLatencyDistribution() {
  try {
    const resp = await fetch(`${API_BASE_URL}/api/metrics/latency-distribution`);
    if (resp.ok) return await resp.json();
  } catch (e) {
    console.error("fetchLatencyDistribution error:", e);
  }
  return null;
}

export async function fetchErrorsOverTime() {
  try {
    const resp = await fetch(`${API_BASE_URL}/api/metrics/errors-over-time`);
    if (resp.ok) return await resp.json();
  } catch (e) {
    console.error("fetchErrorsOverTime error:", e);
  }
  return null;
}

export async function fetchActiveUsersOverTime() {
  try {
    const resp = await fetch(`${API_BASE_URL}/api/metrics/active-users-over-time`);
    if (resp.ok) return await resp.json();
  } catch (e) {
    console.error("fetchActiveUsersOverTime error:", e);
  }
  return null;
}

export async function fetchCachingStats() {
  try {
    const resp = await fetch(`${API_BASE_URL}/api/metrics/caching`);
    if (resp.ok) return await resp.json();
  } catch (e) {
    console.error("fetchCachingStats error:", e);
  }
  return null;
}

export async function fetchWorkflows() {
  try {
    const resp = await fetch(`${API_BASE_URL}/api/metrics/workflows`);
    if (resp.ok) return await resp.json();
  } catch (e) {
    console.error("fetchWorkflows error:", e);
  }
  return null;
}

export async function fetchAlerts() {
  try {
    const resp = await fetch(`${API_BASE_URL}/api/metrics/alerts`);
    if (resp.ok) return await resp.json();
  } catch (e) {
    console.error("fetchAlerts error:", e);
  }
  return null;
}

export async function fetchQuality() {
  try {
    const resp = await fetch(`${API_BASE_URL}/api/metrics/quality`);
    if (resp.ok) return await resp.json();
  } catch (e) {
    console.error("fetchQuality error:", e);
  }
  return null;
}

export async function fetchUserAnalytics() {
  try {
    const resp = await fetch(`${API_BASE_URL}/api/metrics/users/analytics`);
    if (resp.ok) return await resp.json();
  } catch (e) {
    console.error("fetchUserAnalytics error:", e);
  }
  return null;
}

export async function fetchSessions() {
  try {
    const resp = await fetch(`${API_BASE_URL}/api/sessions`);
    if (resp.ok) return await resp.json();
  } catch (e) {
    console.error("fetchSessions error:", e);
  }
  return null;
}

export async function fetchSessionDetail(sessionId: string) {
  try {
    const resp = await fetch(`${API_BASE_URL}/api/sessions/${sessionId}`);
    if (resp.ok) return await resp.json();
  } catch (e) {
    console.error("fetchSessionDetail error:", e);
  }
  return null;
}

export async function fetchIntegrations() {
  try {
    const resp = await fetch(`${API_BASE_URL}/api/integrations`);
    if (resp.ok) return await resp.json();
  } catch (e) {
    console.error("fetchIntegrations error:", e);
  }
  return null;
}

export async function toggleIntegration(id: string) {
  try {
    const resp = await fetch(`${API_BASE_URL}/api/integrations/${id}/toggle`, {
      method: "PATCH",
    });
    if (resp.ok) return await resp.json();
  } catch (e) {
    console.error("toggleIntegration error:", e);
  }
  return null;
}

export async function createIntegration(data: { name: string; provider: string; base_url?: string; api_key?: string }) {
  try {
    const resp = await fetch(`${API_BASE_URL}/api/integrations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (resp.ok) return await resp.json();
  } catch (e) {
    console.error("createIntegration error:", e);
  }
  return null;
}
