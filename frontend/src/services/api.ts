// src/services/api.ts

import { ApiError } from "./authApi";
import { clearToken, getAccessToken } from "./tokenStorage";

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");

async function requestJson<T>(path: string, init: RequestInit = {}): Promise<T> {
    if (!API_BASE) throw new ApiError("missing_api_base_url", 0);

    const url = `${API_BASE}${path.startsWith("/") ? "" : "/"}${path}`;
    const token = getAccessToken();

    let res: Response;
    try {
        res = await fetch(url, {
            ...init,
            mode: "cors",
            headers: {
                "Content-Type": "application/json",
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...(init.headers as Record<string, string> ?? {})
            }
        });
    } catch (e) {
        if (e instanceof TypeError) throw new ApiError("network_error", 0);
        throw e;
    }

    // On 401, clear the token and redirect to root so expired sessions
    // are handled globally without each caller needing to check.
    if (res.status === 401) {
        clearToken();
        window.location.href = "/";
        throw new ApiError("unauthorized", 401);
    }

    if (!res.ok) {
        const text = await res.text();
        let detail = "";
        try {
            const data = JSON.parse(text) as { detail?: string };
            detail = data.detail ?? "";
        } catch { /* no JSON */ }
        throw new ApiError(detail || `Error HTTP ${res.status}`, res.status);
    }

    const text = await res.text();
    if (!text.trim()) return undefined as T;
    return JSON.parse(text) as T;
}

export const api = {
    get: <T,>(path: string) => requestJson<T>(path, { method: "GET" }),
    post: <T,>(path: string, body?: unknown) =>
        requestJson<T>(path, { method: "POST", body: JSON.stringify(body) }),
    put: <T,>(path: string, body?: unknown) =>
        requestJson<T>(path, { method: "PUT", body: JSON.stringify(body) }),
    delete: <T,>(path: string) => requestJson<T>(path, { method: "DELETE" })
};