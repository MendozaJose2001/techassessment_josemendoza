// src/components/PasswordField.tsx

import { useId, useState, type ReactNode } from "react";

type Props = {
  id?: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  /** Enlace o texto alineado a la derecha de la etiqueta (p. ej. «Olvidé mi contraseña») */
  labelExtra?: ReactNode;
};

export function PasswordField({
  id: idProp,
  label,
  value,
  onChange,
  placeholder = "················",
  autoComplete = "current-password",
  required = false,
  minLength,
  maxLength,
  labelExtra,
}: Props) {
  const uid = useId();
  const id = idProp ?? `pwd-${uid}`;
  const [visible, setVisible] = useState(false);

  return (
    <div className="field">
      <div className="field__label-row">
        <label className="field__label" htmlFor={id}>
          {label}
        </label>
        {labelExtra ? (
          <span className="field__label-extra">{labelExtra}</span>
        ) : null}
      </div>
      <div className="field__input-wrap field__input-wrap--password">
        <input
          id={id}
          className="field__input"
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          minLength={minLength}
          maxLength={maxLength}
        />
        <button
          type="button"
          className="field__eye"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
        >
          {visible ? (
            <EyeOffIcon />
          ) : (
            <EyeIcon />
          )}
        </button>
      </div>
    </div>
  );
}

function EyeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 5C7 5 2.73 8.11 1 12c1.73 3.89 6 7 11 7s9.27-3.11 11-7c-1.73-3.89-6-7-11-7zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"
        fill="currentColor"
      />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-3.89-6-7-11-7-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46A11.804 11.804 0 001 12c1.73 3.89 6 7 11 7 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.09.18-.17.38-.22.58-.96 3.52 3.35 6.07 6.68 4.12l1.6 1.6c-1.24.89-2.75 1.35-4.36 1.35-2.76 0-5-2.24-5-5 0-.52.08-1.03.25-1.5z"
        fill="currentColor"
      />
    </svg>
  );
}
