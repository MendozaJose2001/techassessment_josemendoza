// src/pages/LibraryView.tsx

import { useState, useRef, useEffect } from "react";
import type { FlowerRecord } from "../../types/user";

const IRIS_TYPE_LABELS: Record<string, string> = {
    setosa:     "setosa",
    versicolor: "versicolor",
    virginica:  "virginica",
    unknown:    "otro",
};

const IRIS_TYPES = Object.keys(IRIS_TYPE_LABELS);

const TYPE_COLORS: Record<string, { color: string; bg: string }> = {
    setosa:     { color: "#7C3AED", bg: "#F5F3FF" },
    versicolor: { color: "#0369A1", bg: "#F0F9FF" },
    virginica:  { color: "#065F46", bg: "#ECFDF5" },
    unknown:    { color: "#64748B", bg: "#F8FAFC" },
};

interface Props {
    records: FlowerRecord[];
    page: number;
    totalPages: number;
    filterApplied: string | null;
    loading: boolean;
    error: string | null;
    onPageChange: (page: number) => void;
    onFilterChange: (iris_type: string | null) => void;
    onNewRecord: () => void;
    onSelectRecord: (record: FlowerRecord) => void;
    onEditRecord: (record: FlowerRecord) => void;
    onDeleteRecord: (record: FlowerRecord) => void;
}

export function LibraryView({
    records,
    page,
    totalPages,
    filterApplied,
    loading,
    error,
    onPageChange,
    onFilterChange,
    onNewRecord,
    onSelectRecord,
    onEditRecord,
    onDeleteRecord,
}: Props) {
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setDropdownOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    function handleFilterSelect(type: string | null) {
        onFilterChange(type);
        setDropdownOpen(false);
    }

    return (
        <div className="data-card" style={{ display: "flex", flexDirection: "column", height: "100%" }}>

            {/* Title */}
            <h2 style={{ fontSize: "1.25rem", fontWeight: "700", margin: "0 0 1.25rem 0" }}>
                Mi Biblioteca
            </h2>

            {/* Main buttons */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>

                {/* Filter dropdown */}
                <div ref={dropdownRef} style={{ position: "relative" }}>
                    <button
                        onClick={() => setDropdownOpen((v) => !v)}
                        className="btn btn--ghost btn--sm"
                        style={{ gap: "0.4rem" }}
                    >
                        {filterApplied ? (
                            <span style={{ color: TYPE_COLORS[filterApplied]?.color, fontWeight: "700" }}>
                                {IRIS_TYPE_LABELS[filterApplied]}
                            </span>
                        ) : "Todos"}
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M6 9l6 6 6-6" />
                        </svg>
                    </button>

                    {dropdownOpen && (
                        <div style={{
                            position: "absolute",
                            top: "calc(100% + 6px)",
                            left: 0,
                            background: "#fff",
                            border: "1px solid var(--border-color)",
                            borderRadius: "10px",
                            boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                            minWidth: "140px",
                            zIndex: 100,
                            overflow: "hidden",
                        }}>
                            <button
                                onClick={() => handleFilterSelect(null)}
                                style={{
                                    display: "block", width: "100%", padding: "0.6rem 1rem",
                                    textAlign: "left", border: "none", cursor: "pointer", fontSize: "0.875rem",
                                    background: filterApplied === null ? "var(--iris-primary-muted)" : "transparent",
                                    fontWeight: filterApplied === null ? "700" : "500",
                                    color: filterApplied === null ? "var(--iris-primary)" : "var(--text-muted)",
                                }}
                            >
                                Todos
                            </button>
                            {IRIS_TYPES.map((type) => (
                                <button
                                    key={type}
                                    onClick={() => handleFilterSelect(type)}
                                    style={{
                                        display: "block", width: "100%", padding: "0.6rem 1rem",
                                        textAlign: "left", border: "none", cursor: "pointer", fontSize: "0.875rem",
                                        background: filterApplied === type ? "var(--iris-primary-muted)" : "transparent",
                                        fontWeight: filterApplied === type ? "700" : "500",
                                        color: filterApplied === type ? "var(--iris-primary)" : "#334155",
                                    }}
                                >
                                    {IRIS_TYPE_LABELS[type]}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* button for New Record */}
                <button onClick={onNewRecord} className="btn btn--primary btn--sm">
                    + Nuevo registro
                </button>
            </div>

            {/* Error */}
            {error && (
                <div style={{ marginBottom: "1rem", padding: "0.75rem 1rem", backgroundColor: "#fef2f2", borderLeft: "4px solid #ef4444", borderRadius: "8px", color: "#b91c1c", fontSize: "0.875rem" }}>
                    {error}
                </div>
            )}

            {/* Table */}
            <div className="table-scroll" style={{ flex: 1 }}>
                <table className="custom-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Tipo</th>
                            <th style={{ textAlign: "right" }}>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={3} style={{ textAlign: "center", padding: "2rem", color: "var(--text-muted)" }}>
                                    Cargando registros…
                                </td>
                            </tr>
                        ) : records.length === 0 ? (
                            <tr>
                                <td colSpan={3} style={{ textAlign: "center", padding: "2rem", color: "var(--text-muted)" }}>
                                    <p style={{ margin: 0, fontWeight: "600" }}>Sin registros</p>
                                    <p style={{ margin: "0.25rem 0 0", fontSize: "0.875rem" }}>
                                        Pulsa "+ Nuevo registro" para clasificar tu primera flor.
                                    </p>
                                </td>
                            </tr>
                        ) : (
                            records.map((record) => {
                                const typeStyle = TYPE_COLORS[record.iris_type] ?? TYPE_COLORS.unknown;
                                return (
                                    <tr key={record.public_id} style={{ cursor: "pointer" }}>
                                        <td style={{ fontFamily: "monospace", fontSize: "0.85rem", color: "var(--iris-primary)", fontWeight: "700" }}>
                                            {record.public_id.slice(0, 8)}...
                                        </td>
                                        <td>
                                            <span style={{
                                                fontSize: "0.75rem", fontWeight: "700",
                                                color: typeStyle.color, backgroundColor: typeStyle.bg,
                                                padding: "3px 10px", borderRadius: "20px", textTransform: "capitalize",
                                            }}>
                                                {IRIS_TYPE_LABELS[record.iris_type] ?? record.iris_type}
                                            </span>
                                        </td>
                                        <td style={{ textAlign: "right" }}>
                                            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem" }}>
                                                {/* Ver */}
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); onSelectRecord(record); }}
                                                    style={{ background: "none", border: "none", cursor: "pointer", color: "#1E293B", padding: "4px" }}
                                                    title="Ver detalle"
                                                >
                                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                                                        <circle cx="12" cy="12" r="3"/>
                                                    </svg>
                                                </button>
                                                {/* Editar */}
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); onEditRecord(record); }}
                                                    style={{ background: "none", border: "none", cursor: "pointer", color: "var(--iris-primary)", padding: "4px" }}
                                                    title="Editar"
                                                >
                                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                                                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                                                    </svg>
                                                </button>
                                                {/* Eliminar */}
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); onDeleteRecord(record); }}
                                                    style={{ background: "none", border: "none", cursor: "pointer", color: "var(--danger)", padding: "4px" }}
                                                    title="Eliminar"
                                                >
                                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                        <polyline points="3 6 5 6 21 6"/>
                                                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                                                        <path d="M10 11v6"/><path d="M14 11v6"/>
                                                        <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                                                    </svg>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {totalPages > 0 && (
                <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "1rem", marginTop: "1.5rem" }}>
                    <button
                        className="btn btn--ghost btn--sm"
                        onClick={() => onPageChange(Math.max(1, page - 1))}
                        disabled={page <= 1 || loading}
                    >
                        ← Anterior
                    </button>
                    <span style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
                        {page} / {totalPages}
                    </span>
                    <button
                        className="btn btn--ghost btn--sm"
                        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
                        disabled={page >= totalPages || loading}
                    >
                        Siguiente →
                    </button>
                </div>
            )}
        </div>
    );
}