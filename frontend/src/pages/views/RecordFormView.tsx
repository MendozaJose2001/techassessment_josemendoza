// src/pages/RecordFormView.tsx

import { useState, type FormEvent } from "react";
import { createRecord, updateRecord } from "../../services/userApi";
import type { FlowerRecord, CreateRecordPayload } from "../../types/user";
import { ErrorCallout } from "../../components/ErrorCallout";
import { ButtonSpinner } from "../../components/ButtonSpinner";

interface Props {
    record?: FlowerRecord;
    onSaved: (record: FlowerRecord) => void;
    onCancel: () => void;
}

function NumericField({
    id, label, value, onChange,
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
                type="text"
                inputMode="decimal"
                placeholder="ej. 5.1"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                required
            />
        </div>
    );
}

export function RecordFormView({ record, onSaved, onCancel }: Props) {
    const isEdit = record !== undefined;

    const [sepalLength, setSepalLength] = useState(record ? record.sepal_length.toString() : "");
    const [sepalWidth,  setSepalWidth]  = useState(record ? record.sepal_width.toString()  : "");
    const [petalLength, setPetalLength] = useState(record ? record.petal_length.toString() : "");
    const [petalWidth,  setPetalWidth]  = useState(record ? record.petal_width.toString()  : "");
    const [error,   setError]   = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    function validate(): string | null {
        const fields = [
            { name: "Longitud del sépalo", value: sepalLength },
            { name: "Ancho del sépalo",    value: sepalWidth  },
            { name: "Longitud del pétalo", value: petalLength },
            { name: "Ancho del pétalo",    value: petalWidth  },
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
        if (validationError) { setError(validationError); return; }

        const payload: CreateRecordPayload = {
            sepal_length: parseFloat(sepalLength),
            sepal_width:  parseFloat(sepalWidth),
            petal_length: parseFloat(petalLength),
            petal_width:  parseFloat(petalWidth),
        };

        setLoading(true);
        try {
            const saved = isEdit
                ? await updateRecord(record.public_id, payload)
                : await createRecord(payload);
            onSaved(saved);
        } catch (err) {
            console.error("Error guardando registro:", err);
            setError("No se pudo guardar el registro. Intenta de nuevo.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="data-card">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
                <h2 style={{ fontSize: "1.25rem", fontWeight: "700", margin: 0 }}>
                    {isEdit ? "Editar registro" : "Nuevo registro"}
                </h2>
                <button onClick={onCancel} className="btn btn--ghost btn--sm">
                    ✕ Cancelar
                </button>
            </div>
            {isEdit && (
                <p style={{ margin: "0 0 0.5rem 0", fontSize: "0.75rem", fontFamily: "monospace", color: "var(--iris-primary)", fontWeight: "700" }}>
                    {record.public_id}
                </p>
            )}

            <p style={{ fontSize: "0.875rem", color: "var(--text-muted)", marginBottom: "1.5rem", marginTop: 0 }}>
                {isEdit
                    ? "Modifica las características. El modelo reclasificará automáticamente."
                    : "Ingresa las características de la flor. El modelo clasificará automáticamente el tipo Iris."
                }
            </p>

            {error && <ErrorCallout message={error} />}

            <form onSubmit={handleSubmit}>
                <NumericField id="sepal_length" label="Longitud del sépalo" value={sepalLength} onChange={setSepalLength} />
                <NumericField id="sepal_width"  label="Ancho del sépalo"    value={sepalWidth}  onChange={setSepalWidth}  />
                <NumericField id="petal_length" label="Longitud del pétalo" value={petalLength} onChange={setPetalLength} />
                <NumericField id="petal_width"  label="Ancho del pétalo"    value={petalWidth}  onChange={setPetalWidth}  />

                <button
                    type="submit"
                    className={"btn btn--primary btn--block" + (loading ? " btn--busy" : "")}
                    disabled={loading}
                    style={{ marginTop: "0.5rem" }}
                >
                    {loading ? (
                        <>
                            <ButtonSpinner label="Guardando" />
                            {isEdit ? "Reclasificando…" : "Clasificando…"}
                        </>
                    ) : (
                        isEdit ? "Guardar cambios →" : "Clasificar flor →"
                    )}
                </button>
            </form>
        </div>
    );
}