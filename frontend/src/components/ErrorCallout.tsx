// src/components/ErrorCallout.tsx

type Props = {
  message: string;
  /** Título breve; si se omite, solo se muestra el mensaje */
  title?: string;
};

/**
 * Aviso de error discreto para formularios (sin detalle técnico ni API).
 */
export function ErrorCallout({ message, title }: Props) {
  return (
    <div className="error-callout" role="alert">
      {title ? <p className="error-callout__title">{title}</p> : null}
      <p className="error-callout__msg">{message}</p>
    </div>
  );
}
