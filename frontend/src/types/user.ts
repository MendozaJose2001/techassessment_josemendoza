// src/types/user.ts

export interface FlowerRecord {
    public_id: string;
    sepal_length: number;
    sepal_width: number;
    petal_length: number;
    petal_width: number;
    iris_type: string;
}

export interface RecordsResponse {
    filter_applied: string | null;
    records: FlowerRecord[];
    page: number;
    total_pages: number;
}

export interface CreateRecordPayload {
    sepal_length: number;
    sepal_width: number;
    petal_length: number;
    petal_width: number;
}