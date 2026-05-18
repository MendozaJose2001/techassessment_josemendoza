// src/types/auth.ts

export interface LoginPayload {
    user_name: string;
    password: string;
}

export interface RegisterPayload {
    user_name: string;
    password: string;
}

export interface TokenResponse {
    access_token: string;
    token_type: "bearer";
}