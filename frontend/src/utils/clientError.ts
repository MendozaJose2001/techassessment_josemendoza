// src/utils/clientError.ts

import { ApiError } from "../services/authApi";

export type AuthErrorView = {
  /** Texto seguro para mostrar al usuario (sin detalle crudo del API) */
  message: string;
};

/**
 * Convierte errores de red/API en un mensaje claro para la UI.
 * El detalle técnico solo se registra en consola.
 */
export function captureAuthError(
  context: string,
  err: unknown,
  extra?: Record<string, string | number | undefined>,
): AuthErrorView {
  const debugParts: string[] = [];

  if (err instanceof ApiError) {
    debugParts.push(`HTTP ${err.status || "—"}`);
    if (err.message) debugParts.push(err.message);
  } else if (err instanceof Error) {
    debugParts.push(err.name);
    debugParts.push(err.message);
  } else {
    debugParts.push(String(err));
  }

  if (extra) {
    for (const [k, v] of Object.entries(extra)) {
      if (v !== undefined) debugParts.push(`${k}=${v}`);
    }
  }

  console.error(`[Synapse] ${context}`, {
    ...extra,
    error: err,
    message: err instanceof Error ? err.message : String(err),
    ...(err instanceof ApiError ? { status: err.status } : {}),
  });

  return {
    message: userFacingMessage(err),
  };
}

function userFacingMessage(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 408) {
      return "La solicitud tardó demasiado. Comprueba tu conexión e inténtalo de nuevo.";
    }
    if (err.status === 0) {
      return "No pudimos conectar con el servidor. Comprueba tu conexión e inténtalo de nuevo en unos minutos.";
    }
    switch (err.status) {
      case 400:
        return "Los datos enviados no son válidos. Revisa el formulario e inténtalo de nuevo.";
      case 401:
        return "Correo o usuario y contraseña no coinciden con esta cuenta y rol. Revísalos e inténtalo de nuevo.";
      case 403:
        return "No tienes permiso para realizar esta acción. Si necesitas ayuda, contacta con soporte.";
      case 404:
        return "No encontramos lo que buscabas. Comprueba los datos o inténtalo más tarde.";
      case 409:
        return "Ese correo o nombre de usuario ya está en uso. Prueba con otros datos o inicia sesión.";
      case 422:
        return "Algunos datos no son válidos. Revisa el formulario e inténtalo de nuevo.";
      case 429:
        return "Demasiados intentos seguidos. Espera unos minutos e inténtalo de nuevo.";
      default:
        if (err.status >= 500) {
          return "El servicio no está disponible en este momento. Inténtalo más tarde.";
        }
        return "No se pudo completar la solicitud. Inténtalo de nuevo.";
    }
  }

  if (err instanceof Error && err.name === "AbortError") {
    return "La solicitud tardó demasiado. Comprueba tu conexión e inténtalo de nuevo.";
  }

  return "Algo salió mal. Inténtalo de nuevo en unos momentos.";
}
