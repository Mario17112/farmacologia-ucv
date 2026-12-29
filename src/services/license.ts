import { LICENSE_API_URL } from '../config/endpoints';

export interface LicenseValidationPayload {
  codigo: string;
  device_id: string;
  alumno: string;
}

export interface LicenseValidationResult {
  ok: boolean;
  mensaje: string;
  isNetworkError?: boolean;
}

export async function validateAccessCode(
  payload: LicenseValidationPayload
): Promise<LicenseValidationResult> {
  try {
    const response = await fetch(LICENSE_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain',
      },
      body: JSON.stringify({
        codigo: payload.codigo.trim(),
        device_id: payload.device_id,
        alumno: payload.alumno.trim(),
      }),
      redirect: 'follow',
    });

    if (!response.ok) {
      return {
        ok: false,
        mensaje: `El servidor de licencias respondió con estado HTTP ${response.status}. Intenta nuevamente.`,
        isNetworkError: response.status >= 500,
      };
    }

    const text = await response.text();
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(text) as Record<string, unknown>;
    } catch {
      return {
        ok: false,
        mensaje: 'No se pudo interpretar la respuesta del servidor de licencias.',
        isNetworkError: true,
      };
    }

    const ok = parsed.ok === true;
    const mensaje =
      typeof parsed.mensaje === 'string' && parsed.mensaje.trim().length > 0
        ? parsed.mensaje.trim()
        : ok
          ? 'Licencia activada correctamente.'
          : 'El código de acceso no es válido o fue bloqueado.';

    return { ok, mensaje };
  } catch {
    return {
      ok: false,
      mensaje:
        'No se pudo conectar con el servidor de licencias. Verifica tu conexión a internet e intenta nuevamente.',
      isNetworkError: true,
    };
  }
}
