// src/services/authApi.ts

import type { LoginPayload, RegisterPayload, TokenResponse } from "../types/auth";
import { persistToken } from "./tokenStorage";

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");

export class ApiError extends Error {
    status: number;
    constructor(message: string, status: number) {
        super(message);
        this.name = "ApiError";
        this.status = status;
    }
}

async function requestJson<T>(path: string, init: RequestInit = {}): Promise<T> {
    if (!API_BASE) throw new ApiError("missing_api_base_url", 0);

    const url = `${API_BASE}${path.startsWith("/") ? "" : "/"}${path}`;

    let res: Response;
    try {
        res = await fetch(url, {
            ...init,
            mode: "cors",
            headers: {
                "Content-Type": "application/json",
                ...(init.headers as Record<string, string> ?? {}),
            },
        });
    } catch (e) {
        if (e instanceof TypeError) throw new ApiError("network_error", 0);
        throw e;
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
    return JSON.parse(text) as T;
}

export async function login(payload: LoginPayload): Promise<void> {
    const data = await requestJson<TokenResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify(payload),
    });
    persistToken(data.access_token);
}

export async function register(payload: RegisterPayload): Promise<void> {
    const data = await requestJson<TokenResponse>("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
    });
    persistToken(data.access_token);
}