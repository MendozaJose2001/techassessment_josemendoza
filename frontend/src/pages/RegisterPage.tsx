// src/pages/RegisterPage.tsx

import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BrandLogo } from "../components/BrandLogo";
import { ButtonSpinner } from "../components/ButtonSpinner";
import { ErrorCallout } from "../components/ErrorCallout";
import { PasswordField } from "../components/PasswordField";
import { register } from "../services/authApi";
import { captureAuthError } from "../utils/clientError";

export function RegisterPage() {
    const navigate = useNavigate();
    const [userName, setUserName] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setError(null);

        if (password.length < 15 || password.length > 64) {
            setError("La contraseña debe tener entre 15 y 64 caracteres.");
            return;
        }

        setLoading(true);
        try {
            await register({ user_name: userName.trim(), password });
            navigate("/dashboard", { replace: true });
        } catch (err) {
            const v = captureAuthError("Registro", err, {});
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
            <div className="login-card register-card login-card--surface">
                <header className="auth-top auth-top--login" style={{ marginBottom: "1rem" }}>
                    <BrandLogo size="sm" />
                    <Link className="auth-top__link" to="/">Inicio</Link>
                </header>
                <h1 className="login-card__title login-card__title--hero">
                    Crear cuenta
                </h1>
                <p className="login-card__subtitle login-card__subtitle--hero">
                    Regístrate para clasificar y gestionar tus registros de flores Iris.
                </p>
                <form className="register-form" onSubmit={handleSubmit}>
                    {error ? (
                        <ErrorCallout title="Revisa los datos" message={error} />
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
                        placeholder="Mínimo 15 caracteres"
                        autoComplete="new-password"
                        required
                        minLength={15}
                        maxLength={64}
                    />
                    <p className="register-form__policy-hint">
                        Contraseña de 15 a 64 caracteres. El usuario debe cumplir la norma ISO/IEC 24703.
                    </p>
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
                                <ButtonSpinner label="Creando cuenta" />
                                Creando…
                            </>
                        ) : (
                            <>
                                Crear cuenta
                                <span className="btn__arrow" aria-hidden>→</span>
                            </>
                        )}
                    </button>
                </form>
                <p className="register-card__switch">
                    ¿Ya tienes una cuenta?{" "}
                    <Link to="/login" className="auth-inline-cta">
                        Iniciar sesión
                    </Link>
                </p>
            </div>
        </div>
    );
}