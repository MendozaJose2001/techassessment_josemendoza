// src/services/userApi.ts

import { api } from "./api";
import type { FlowerRecord, RecordsResponse, CreateRecordPayload } from "../types/user";

export async function getRecords(
    page: number = 1,
    iris_type?: string
): Promise<RecordsResponse> {
    const params = new URLSearchParams({ page: String(page) });
    if (iris_type) params.append("iris_type", iris_type);
    return api.get<RecordsResponse>(`/user/record?${params.toString()}`);
}

export async function createRecord(
    payload: CreateRecordPayload
): Promise<FlowerRecord> {
    return api.post<FlowerRecord>("/user/record", payload);
}

export async function updateRecord(
    public_id: string,
    payload: CreateRecordPayload
): Promise<FlowerRecord> {
    return api.put<FlowerRecord>(`/user/record/${public_id}`, payload);
}

export async function deleteRecord(public_id: string): Promise<void> {
    return api.delete<void>(`/user/record/${public_id}`);
}