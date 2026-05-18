// src/pages/WelcomePage.tsx

import { Link } from "react-router-dom";
import { BrandLogo } from "../components/BrandLogo";

export function WelcomePage() {
    return (
        <div style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "var(--synapse-bg)",
        }}>
            <div className="login-card welcome-card login-card--surface">
                <div style={{ marginBottom: "1rem" }}>
                    <BrandLogo size="md" />
                </div>
                <p className="welcome-card__eyebrow">Bienvenido</p>
                <h1 className="login-card__title login-card__title--hero welcome-card__headline">
                    FlowerIris
                </h1>
                <p className="login-card__subtitle login-card__subtitle--hero welcome-card__subtitle">
                    Clasifica flores Iris automáticamente usando machine learning.
                    Inicia sesión o crea una cuenta para comenzar.
                </p>
                <div className="welcome-card__actions">
                    <Link
                        className="btn btn--primary btn--block btn--lg btn--pill"
                        to="/login"
                    >
                        Iniciar sesión
                        <span className="btn__icon welcome-card__chev" aria-hidden>→</span>
                    </Link>
                    <Link
                        className="btn btn--outline btn--block btn--lg btn--pill"
                        to="/register"
                    >
                        Crear cuenta
                    </Link>
                </div>
            </div>
        </div>
    );
}