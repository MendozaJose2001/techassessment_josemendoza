// src/pages/DashboardPage.tsx

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { BrandLogo } from "../components/BrandLogo";
import { clearToken, getStoredUserName } from "../services/tokenStorage";
import { getRecords, deleteRecord } from "../services/userApi";
import { LibraryView } from "./views/LibraryView";
import { RecordFormView } from "./views/RecordFormView";
import { RecordDetailView } from "./views/RecordDetailView";
import type { FlowerRecord } from "../types/user";

type ActiveView = "placeholder" | "form" | "detail";

export function DashboardPage() {
    const navigate = useNavigate();
    const userName = getStoredUserName() ?? "Usuario";

    const [activeView, setActiveView] = useState<ActiveView>("placeholder");
    const [records, setRecords] = useState<FlowerRecord[]>([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [filterApplied, setFilterApplied] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // libraryRefresh is a counter incremented after any mutation (create,
    // update, delete). The useEffect depends on it, so the library reloads
    // automatically without needing to pass callbacks down to child views.
    const [libraryRefresh, setLibraryRefresh] = useState(0);

    
    const [selectedRecord, setSelectedRecord] = useState<FlowerRecord | null>(null);

    useEffect(() => {
        async function loadRecords() {
            try {
                setLoading(true);
                setError(null);
                const data = await getRecords(page, filterApplied ?? undefined);
                setRecords(data.records);
                setTotalPages(data.total_pages);
            } catch (err) {
                console.error("Error cargando registros:", err);
                setError("No se pudieron cargar los registros. Intenta de nuevo.");
            } finally {
                setLoading(false);
            }
        }
        loadRecords();
    }, [page, filterApplied, libraryRefresh]);

    function handleFilterChange(iris_type: string | null) {
        setFilterApplied(iris_type);
        setPage(1);
    }

    function handleSelectRecord(record: FlowerRecord) {
        setSelectedRecord(record);
        setActiveView("detail");
    }

    function handleNewRecord() {
        setSelectedRecord(null);
        setActiveView("form");
    }

    function handleEditRecord(record: FlowerRecord) {
        setSelectedRecord(record);
        setActiveView("form");
    }

    async function handleDeleteRecord(record: FlowerRecord) {
        try {
            await deleteRecord(record.public_id);
            setLibraryRefresh((n) => n + 1);
            if (selectedRecord?.public_id === record.public_id) {
                setSelectedRecord(null);
                setActiveView("placeholder");
            }
        } catch (err) {
            console.error("Error eliminando registro:", err);
        }
    }

    function handleSaved(record: FlowerRecord) {
        setSelectedRecord(record);
        setLibraryRefresh((n) => n + 1);
        setActiveView("detail");
    }

    function handleCancel() {
        setSelectedRecord(null);
        setActiveView("placeholder");
    }

    function handleLogout() {
        clearToken();
        navigate("/", { replace: true });
    }

    return (
        <div className="dashboard-container">
            <div className="main-content">

                <header className="topbar">
                    <BrandLogo size="sm" />
                    <div className="user-profile-group">
                        <div className="user-badge">
                            <div className="avatar-circle">
                                {userName.charAt(0).toUpperCase()}
                            </div>
                            <div style={{ lineHeight: "1.2" }}>
                                <p style={{ fontSize: "14px", fontWeight: "bold", margin: 0 }}>{userName}</p>
                                <p style={{ fontSize: "12px", color: "var(--text-muted)", margin: 0 }}>Usuario</p>
                            </div>
                        </div>
                        <button onClick={handleLogout} className="btn btn--ghost btn--sm">
                            Cerrar sesión
                        </button>
                    </div>
                </header>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem", alignItems: "stretch", gridAutoRows: "minmax(480px, auto)" }}>

                    <LibraryView
                        records={records}
                        page={page}
                        totalPages={totalPages}
                        filterApplied={filterApplied}
                        loading={loading}
                        error={error}
                        onPageChange={setPage}
                        onFilterChange={handleFilterChange}
                        onNewRecord={handleNewRecord}
                        onSelectRecord={handleSelectRecord}
                        onEditRecord={handleEditRecord}
                        onDeleteRecord={handleDeleteRecord}
                    />

                    {activeView === "placeholder" && (
                        <div className="data-card" style={{ textAlign: "center", padding: "3rem 2rem", color: "var(--text-muted)" }}>
                            <p style={{ margin: 0, fontWeight: "600" }}>
                                Selecciona un registro o crea uno nuevo
                            </p>
                            <p style={{ margin: "0.25rem 0 0", fontSize: "0.875rem" }}>
                                El detalle aparecerá aquí.
                            </p>
                        </div>
                    )}

                    {activeView === "form" && (
                        <RecordFormView
                            record={selectedRecord ?? undefined}
                            onSaved={handleSaved}
                            onCancel={handleCancel}
                        />
                    )}

                    {activeView === "detail" && selectedRecord && (
                        <RecordDetailView record={selectedRecord} />
                    )}

                </div>
            </div>
        </div>
    );
}