import type { IApiErrorBody } from '@/types';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
).replace(/\/+$/, '');

const TOKEN_STORAGE_KEY = 'kallpatrain_backoffice_token';

const KNOWN_ERROR_TRANSLATIONS: Array<[RegExp, string]> = [
  [/invalid email or password/i, 'Correo o contraseña incorrectos.'],
  [/could not validate credentials/i, 'Tu sesión expiró. Vuelve a iniciar sesión.'],
  [/inactive user|account is inactive/i, 'Tu cuenta está desactivada. Contacta con soporte.'],
  [/insufficient permissions/i, 'No tienes permisos para acceder a esta sección.'],
  [/email already registered/i, 'Ya existe una cuenta registrada con este correo.'],
  [/user not found/i, 'No encontramos el usuario solicitado.'],
  [/equipment slug already exists/i, 'Ya existe un equipo con ese identificador.'],
  [/injury tag slug already exists/i, 'Ya existe una lesión con ese identificador.'],
  [/exercise slug already exists/i, 'Ya existe un ejercicio con ese identificador.'],
  [/race slug already exists/i, 'Ya existe una carrera con ese identificador.'],
  [/ai agent key already exists/i, 'Ya existe un agente con esa clave única.'],
  [/not found/i, 'No encontramos el registro solicitado.'],
  [/at least (\d+) characters/i, 'Uno de los campos no cumple con la longitud mínima requerida.'],
];

function fallbackMessageByStatus(status: number): string {
  switch (status) {
    case 400:
      return 'Los datos enviados no son válidos. Revísalos e inténtalo de nuevo.';
    case 401:
      return 'Correo o contraseña incorrectos, o tu sesión ha expirado.';
    case 403:
      return 'No tienes permisos para realizar esta acción.';
    case 404:
      return 'No encontramos el elemento que estás buscando.';
    case 409:
      return 'Ya existe un registro con ese identificador.';
    case 422:
      return 'Revisa los datos ingresados e inténtalo nuevamente.';
    default:
      return status >= 500
        ? 'Ocurrió un problema en el servidor. Inténtalo nuevamente en unos momentos.'
        : 'No se pudo completar la operación. Inténtalo nuevamente.';
  }
}

function humanizeDetail(status: number, detail: IApiErrorBody['detail']): string {
  let rawMessage = '';
  if (typeof detail === 'string') {
    rawMessage = detail.trim();
  } else if (Array.isArray(detail) && detail.length > 0) {
    const firstMsg = detail.find((item) => Boolean(item.msg))?.msg?.trim();
    if (firstMsg) {
      rawMessage = firstMsg;
    }
  }

  if (!rawMessage) {
    return fallbackMessageByStatus(status);
  }

  for (const [pattern, friendly] of KNOWN_ERROR_TRANSLATIONS) {
    if (pattern.test(rawMessage)) {
      return friendly;
    }
  }

  return rawMessage;
}

export class ApiError extends Error {
  readonly status: number;
  readonly detail: string;

  constructor(status: number, detail: string) {
    super(detail);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
  }
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

function buildUrl(
  path: string,
  query?: Record<string, string | number | boolean | undefined>,
): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${API_BASE_URL}${normalizedPath}`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

export async function apiRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
    body?: unknown;
    query?: Record<string, string | number | boolean | undefined>;
    token?: string | null;
  } = {},
): Promise<T> {
  const { method = 'GET', body, query, token } = options;
  const authToken = token !== undefined ? token : getStoredToken();

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      0,
      'No pudimos conectar con el servidor. Verifica tu conexión e inténtalo nuevamente.',
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const errBody = payload as IApiErrorBody | null;
    throw new ApiError(response.status, humanizeDetail(response.status, errBody?.detail));
  }

  return payload as T;
}

export async function apiUploadFile<T>(
  path: string,
  formData: FormData,
  token?: string | null,
): Promise<T> {
  const authToken = token !== undefined ? token : getStoredToken();
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path), {
      method: 'POST',
      headers,
      body: formData,
    });
  } catch {
    throw new ApiError(
      0,
      'No pudimos conectar con el servidor para subir el archivo. Verifica tu conexión.',
    );
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const errBody = payload as IApiErrorBody | null;
    throw new ApiError(response.status, humanizeDetail(response.status, errBody?.detail));
  }

  return payload as T;
}
