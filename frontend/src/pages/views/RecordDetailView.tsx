// src/pages/RecordDetailView.tsx

import type { FlowerRecord } from "../../types/user";

const IRIS_TYPE_LABELS: Record<string, string> = {
    setosa:     "Setosa",
    versicolor: "Versicolor",
    virginica:  "Virginica",
    unknown:    "Otro",
};

const IRIS_TYPE_IMAGES: Record<string, string> = {
    setosa:     "/setosa.jpg",
    versicolor: "/versicolor.jpg",
    virginica:  "/virginica.jpg",
    unknown:    "/otro.jpg",
};

const TYPE_COLORS: Record<string, { color: string; bg: string }> = {
    setosa:     { color: "#7C3AED", bg: "#F5F3FF" },
    versicolor: { color: "#0369A1", bg: "#F0F9FF" },
    virginica:  { color: "#065F46", bg: "#ECFDF5" },
    unknown:    { color: "#64748B", bg: "#F8FAFC" },
};

interface Props {
    record: FlowerRecord;
}

export function RecordDetailView({ record }: Props) {
    const typeLabel = IRIS_TYPE_LABELS[record.iris_type] ?? record.iris_type;
    const typeImage = IRIS_TYPE_IMAGES[record.iris_type] ?? "/otro.jpg";
    const typeStyle = TYPE_COLORS[record.iris_type] ?? TYPE_COLORS.unknown;

    return (
        <div className="data-card" style={{ padding: 0, overflow: "hidden" }}>

            {/* Parte superior — imagen con tipo superpuesto */}
            <div style={{ position: "relative" }}>
                <img
                    src={typeImage}
                    alt={typeLabel}
                    style={{
                        width: "100%",
                        display: "block",
                        objectFit: "cover",
                        maxHeight: "320px",
                    }}
                />
                <span style={{
                    position: "absolute",
                    top: "1rem",
                    left: "1rem",
                    fontSize: "0.875rem",
                    fontWeight: "700",
                    color: typeStyle.color,
                    backgroundColor: typeStyle.bg,
                    padding: "4px 12px",
                    borderRadius: "20px",
                    opacity: 0.95,
                }}>
                    {typeLabel}
                </span>
            </div>

            {/* Parte inferior — características */}
            <div style={{ padding: "1.5rem" }}>
                <p style={{ margin: "0 0 1rem 0", fontSize: "0.75rem", fontFamily: "monospace", color: "var(--iris-primary)", fontWeight: "700" }}>
                    {record.public_id}
                </p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                    <div style={{ background: "#f8fafc", borderRadius: "10px", padding: "0.75rem 1rem" }}>
                        <p style={{ margin: 0, fontSize: "0.75rem", fontWeight: "600", color: "var(--text-muted)" }}>
                            Longitud del sépalo
                        </p>
                        <p style={{ margin: "0.2rem 0 0", fontSize: "1.1rem", fontWeight: "700" }}>
                            {record.sepal_length} <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: "400" }}>cm</span>
                        </p>
                    </div>
                    <div style={{ background: "#f8fafc", borderRadius: "10px", padding: "0.75rem 1rem" }}>
                        <p style={{ margin: 0, fontSize: "0.75rem", fontWeight: "600", color: "var(--text-muted)" }}>
                            Ancho del sépalo
                        </p>
                        <p style={{ margin: "0.2rem 0 0", fontSize: "1.1rem", fontWeight: "700" }}>
                            {record.sepal_width} <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: "400" }}>cm</span>
                        </p>
                    </div>
                    <div style={{ background: "#f8fafc", borderRadius: "10px", padding: "0.75rem 1rem" }}>
                        <p style={{ margin: 0, fontSize: "0.75rem", fontWeight: "600", color: "var(--text-muted)" }}>
                            Longitud del pétalo
                        </p>
                        <p style={{ margin: "0.2rem 0 0", fontSize: "1.1rem", fontWeight: "700" }}>
                            {record.petal_length} <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: "400" }}>cm</span>
                        </p>
                    </div>
                    <div style={{ background: "#f8fafc", borderRadius: "10px", padding: "0.75rem 1rem" }}>
                        <p style={{ margin: 0, fontSize: "0.75rem", fontWeight: "600", color: "var(--text-muted)" }}>
                            Ancho del pétalo
                        </p>
                        <p style={{ margin: "0.2rem 0 0", fontSize: "1.1rem", fontWeight: "700" }}>
                            {record.petal_width} <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: "400" }}>cm</span>
                        </p>
                    </div>
                </div>
            </div>

        </div>
    );
}