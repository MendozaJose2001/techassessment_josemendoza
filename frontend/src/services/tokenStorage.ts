// src/services/tokenStorage.ts

const ACCESS = "floweriris_access_token";
const USER_NAME = "floweriris_user_name";

function decodeJwtPayload(token: string): Record<string, unknown> | null {
    try {
        const base64Url = token.split(".")[1];
        if (!base64Url) return null;
        const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
        const jsonString = decodeURIComponent(
            atob(base64)
                .split("")
                .map((c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0"))
                .join(""),
        );
        return JSON.parse(jsonString) as Record<string, unknown>;
    } catch {
        return null;
    }
}

export function persistToken(token: string): void {
    localStorage.setItem(ACCESS, token);

    const payload = decodeJwtPayload(token);
    if (payload && typeof payload.sub === "string" && payload.sub) {
        localStorage.setItem(USER_NAME, payload.sub);
    }
}

export function getAccessToken(): string | null {
    return localStorage.getItem(ACCESS);
}

export function getStoredUserName(): string | null {
    return localStorage.getItem(USER_NAME);
}

export function clearToken(): void {
    localStorage.removeItem(ACCESS);
    localStorage.removeItem(USER_NAME);
}