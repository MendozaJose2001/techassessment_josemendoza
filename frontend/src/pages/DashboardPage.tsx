// src/pages/DashboardPage.tsx

import { useNavigate } from "react-router-dom";
import { BrandLogo } from "../components/BrandLogo";
import { clearToken, getStoredUserName } from "../services/tokenStorage";

export function DashboardPage() {
    const navigate = useNavigate();
    const userName = getStoredUserName() ?? "Usuario";

    function handleLogout() {
        clearToken();
        navigate("/", { replace: true });
    }

    return (
        <div className="dashboard-container">
            <div className="main-content">

                {/* HEADER */}
                <header className="topbar">
                    <BrandLogo size="sm" />
                    <div className="user-profile-group">
                        <div className="user-badge">
                            <div className="avatar-circle">
                                {userName.charAt(0).toUpperCase()}
                            </div>
                            <div style={{ lineHeight: "1.2" }}>
                                <p style={{ fontSize: "14px", fontWeight: "bold", margin: 0 }}>
                                    {userName}
                                </p>
                                <p style={{ fontSize: "12px", color: "var(--text-muted)", margin: 0 }}>
                                    Usuario
                                </p>
                            </div>
                        </div>
                        <button onClick={handleLogout} className="btn btn--ghost btn--sm">
                            Cerrar sesión
                        </button>
                    </div>
                </header>

                {/* CONTENIDO — placeholder */}
                <div className="data-card" style={{ marginTop: "2rem" }}>
                    <h1 style={{ fontSize: "1.5rem", fontWeight: "700", margin: 0 }}>
                        Mis registros de flores
                    </h1>
                    <p style={{ color: "var(--text-muted)", marginTop: "0.5rem" }}>
                        En proceso...
                    </p>
                </div>

            </div>
        </div>
    );
}