// src/pages/LoginPage.tsx

import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BrandLogo } from "../components/BrandLogo";
import { ButtonSpinner } from "../components/ButtonSpinner";
import { ErrorCallout } from "../components/ErrorCallout";
import { PasswordField } from "../components/PasswordField";
import { login } from "../services/authApi";
import { captureAuthError } from "../utils/clientError";

export function LoginPage() {
    const navigate = useNavigate();
    const [userName, setUserName] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setError(null);
        setLoading(true);
        try {
            await login({ user_name: userName.trim(), password });
            navigate("/dashboard", { replace: true });
        } catch (err) {
            const v = captureAuthError("Login", err, {});
            setError(v.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "var(--synapse-bg)",
        }}>
            <div className="login-card login-card--auth login-card--surface">
                <header className="auth-top auth-top--login" style={{ marginBottom: "1rem" }}>
                    <BrandLogo size="sm" />
                    <Link className="auth-top__link" to="/">Inicio</Link>
                </header>
                <h1 className="login-card__title login-card__title--hero">
                    Hola de nuevo
                </h1>
                <p className="login-card__subtitle login-card__subtitle--hero">
                    Accede a tu panel de clasificación de flores Iris.
                </p>
                <form onSubmit={handleSubmit}>
                    {error ? (
                        <ErrorCallout
                            title="No se pudo iniciar sesión"
                            message={error}
                        />
                    ) : null}
                    <div className="field">
                        <label className="field__label" htmlFor="user_name">
                            Nombre de usuario
                        </label>
                        <input
                            id="user_name"
                            className="field__input field__input--muted"
                            type="text"
                            autoComplete="username"
                            placeholder="ej. iris_user01"
                            value={userName}
                            onChange={(e) => setUserName(e.target.value)}
                            required
                        />
                    </div>
                    <PasswordField
                        label="Contraseña"
                        value={password}
                        onChange={setPassword}
                        placeholder="Tu contraseña"
                        required
                    />
                    <button
                        type="submit"
                        className={
                            "btn btn--primary btn--block btn--lg btn--pill" +
                            (loading ? " btn--busy" : "")
                        }
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <ButtonSpinner label="Iniciando sesión" />
                                Conectando…
                            </>
                        ) : (
                            <>
                                Entrar
                                <span className="btn__arrow" aria-hidden>→</span>
                            </>
                        )}
                    </button>
                </form>
                <p className="login-layout__footer-text login-layout__footer-text--auth">
                    ¿No tienes una cuenta?{" "}
                    <Link to="/register" className="auth-inline-cta">
                        Crear una cuenta
                    </Link>
                </p>
            </div>
        </div>
    );
}