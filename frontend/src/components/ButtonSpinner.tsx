// src/components/ButtonSpinner.tsx
type Props = { className?: string; label?: string };

export function ButtonSpinner({ className = "", label = "Cargando" }: Props) {
  return (
    <span className={`btn-spinner ${className}`.trim()} role="status" aria-live="polite">
      <svg className="btn-spinner__svg" viewBox="0 0 24 24" aria-hidden>
        <circle
          className="btn-spinner__track"
          cx="12"
          cy="12"
          r="10"
          fill="none"
          strokeWidth="3"
        />
        <circle
          className="btn-spinner__arc"
          cx="12"
          cy="12"
          r="10"
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
}
