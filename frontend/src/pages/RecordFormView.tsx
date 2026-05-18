// src/pages/RecordFormView.tsx

import { useState, type FormEvent } from "react";
import { createRecord } from "../services/userApi";
import type { FlowerRecord, CreateRecordPayload } from "../types/user";
import { ErrorCallout } from "../components/ErrorCallout";
import { ButtonSpinner } from "../components/ButtonSpinner";

interface Props {
    onCreated: (record: FlowerRecord) => void;
    onCancel: () => void;
}

function NumericField({
    id,
    label,
    value,
    onChange,
}: {
    id: string;
    label: string;
    value: string;
    onChange: (v: string) => void;
}) {
    return (
        <div className="field">
            <label className="field__label" htmlFor={id}>
                {label} <span style={{ fontWeight: "400", color: "var(--iris-text-subtle)" }}>(cm)</span>
            </label>
            <input
                id={id}
                className="field__input field__input--muted"
                type="number"
                step="0.1"
                min="0.1"
                max="10"
                placeholder="ej. 5.1"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                required
            />
        </div>
    );
}

export function RecordFormView({ onCreated, onCancel }: Props) {
    const [sepalLength, setSepalLength] = useState("");
    const [sepalWidth, setSepalWidth]   = useState("");
    const [petalLength, setPetalLength] = useState("");
    const [petalWidth, setPetalWidth]   = useState("");
    const [error, setError]             = useState<string | null>(null);
    const [loading, setLoading]         = useState(false);

    function validate(): string | null {
        const fields = [
            { name: "Longitud del sépalo", value: sepalLength },
            { name: "Ancho del sépalo",    value: sepalWidth },
            { name: "Longitud del pétalo", value: petalLength },
            { name: "Ancho del pétalo",    value: petalWidth },
        ];

        for (const field of fields) {
            const num = parseFloat(field.value);
            if (isNaN(num)) return `${field.name} debe ser un número válido.`;
            if (num <= 0)   return `${field.name} debe ser mayor que 0 cm.`;
            if (num > 10)   return `${field.name} no puede superar 10 cm.`;
        }
        return null;
    }

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setError(null);

        const validationError = validate();
        if (validationError) {
            setError(validationError);
            return;
        }

        const payload: CreateRecordPayload = {
            sepal_length: parseFloat(sepalLength),
            sepal_width:  parseFloat(sepalWidth),
            petal_length: parseFloat(petalLength),
            petal_width:  parseFloat(petalWidth),
        };

        setLoading(true);
        try {
            const record = await createRecord(payload);
            onCreated(record);
        } catch (err) {
            console.error("Error creando registro:", err);
            setError("No se pudo crear el registro. Intenta de nuevo.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="data-card">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
                <h2 style={{ fontSize: "1.25rem", fontWeight: "700", margin: 0 }}>
                    Nuevo registro
                </h2>
                <button onClick={onCancel} className="btn btn--ghost btn--sm">
                    ✕ Cancelar
                </button>
            </div>

            <p style={{ fontSize: "0.875rem", color: "var(--text-muted)", marginBottom: "1.5rem", marginTop: 0 }}>
                Ingresa las características de la flor. El modelo clasificará automáticamente el tipo Iris.
            </p>

            {error && <ErrorCallout message={error} />}

            <form onSubmit={handleSubmit}>
                <NumericField
                    id="sepal_length"
                    label="Longitud del sépalo"
                    value={sepalLength}
                    onChange={setSepalLength}
                />
                <NumericField
                    id="sepal_width"
                    label="Ancho del sépalo"
                    value={sepalWidth}
                    onChange={setSepalWidth}
                />
                <NumericField
                    id="petal_length"
                    label="Longitud del pétalo"
                    value={petalLength}
                    onChange={setPetalLength}
                />
                <NumericField
                    id="petal_width"
                    label="Ancho del pétalo"
                    value={petalWidth}
                    onChange={setPetalWidth}
                />

                <button
                    type="submit"
                    className={"btn btn--primary btn--block" + (loading ? " btn--busy" : "")}
                    disabled={loading}
                    style={{ marginTop: "0.5rem" }}
                >
                    {loading ? (
                        <>
                            <ButtonSpinner label="Clasificando" />
                            Clasificando…
                        </>
                    ) : (
                        "Clasificar flor →"
                    )}
                </button>
            </form>
        </div>
    );
}