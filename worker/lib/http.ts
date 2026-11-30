export class HttpError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
  }
}

export function json(data: unknown, status = 200, headers: HeadersInit = {}): Response {
  const responseHeaders = new Headers(headers);
  responseHeaders.set('Content-Type', 'application/json; charset=utf-8');
  responseHeaders.set('Cache-Control', 'no-store');
  return new Response(JSON.stringify(data), { status, headers: responseHeaders });
}

export function errorResponse(error: unknown): Response {
  if (error instanceof HttpError) {
    return json({ error: { code: error.code, message: error.message } }, error.status);
  }

  console.error('Unhandled API error');
  return json(
    { error: { code: 'INTERNAL_ERROR', message: 'Ocorreu um erro inesperado.' } },
    500,
  );
}

const MAX_JSON_BYTES = 16_384;

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  const contentType = (request.headers.get('Content-Type') ?? '').split(';', 1)[0].trim().toLowerCase();
  if (contentType !== 'application/json') {
    throw new HttpError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Envie o conteúdo como application/json.');
  }

  const declaredLength = request.headers.get('Content-Length');
  if (declaredLength !== null) {
    const parsedLength = Number(declaredLength);
    if (!Number.isSafeInteger(parsedLength) || parsedLength < 0) {
      throw new HttpError(400, 'INVALID_CONTENT_LENGTH', 'O tamanho da requisição é inválido.');
    }
    if (parsedLength > MAX_JSON_BYTES) {
      throw new HttpError(413, 'PAYLOAD_TOO_LARGE', 'A requisição é muito grande.');
    }
  }

  const reader = request.body?.getReader();
  if (!reader) {
    throw new HttpError(400, 'INVALID_JSON', 'O corpo da requisição não contém JSON válido.');
  }

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_JSON_BYTES) {
        await reader.cancel();
        throw new HttpError(413, 'PAYLOAD_TOO_LARGE', 'A requisição é muito grande.');
      }
      chunks.push(value);
    }
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(400, 'INVALID_JSON', 'Não foi possível ler o corpo da requisição.');
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  let value: unknown;
  try {
    value = JSON.parse(new TextDecoder('utf-8', { fatal: true, ignoreBOM: false }).decode(bytes));
  } catch {
    throw new HttpError(400, 'INVALID_JSON', 'O corpo da requisição não contém JSON válido.');
  }

  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new HttpError(400, 'INVALID_BODY', 'O corpo da requisição deve ser um objeto JSON.');
  }
  return value as Record<string, unknown>;
}

export function rejectUnknownFields(
  body: Record<string, unknown>,
  allowedFields: readonly string[],
): void {
  const allowed = new Set(allowedFields);
  const unknown = Object.keys(body).find((field) => !allowed.has(field));
  if (unknown) {
    throw new HttpError(400, 'UNKNOWN_FIELD', 'O campo ' + unknown + ' não é aceito.');
  }
}

export function requireString(
  value: unknown,
  field: string,
  minLength: number,
  maxLength: number,
): string {
  if (typeof value !== 'string') {
    throw new HttpError(400, 'VALIDATION_ERROR', 'O campo ' + field + ' é obrigatório.');
  }
  const normalized = value.trim();
  if (normalized.length < minLength || normalized.length > maxLength) {
    throw new HttpError(
      400,
      'VALIDATION_ERROR',
      'O campo ' + field + ' deve ter entre ' + minLength + ' e ' + maxLength + ' caracteres.',
    );
  }
  return normalized;
}

export function requireInteger(
  value: unknown,
  field: string,
  minimum: number,
  maximum: number,
): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < minimum || value > maximum) {
    throw new HttpError(
      400,
      'VALIDATION_ERROR',
      'O campo ' + field + ' deve ser um número inteiro entre ' + minimum + ' e ' + maximum + '.',
    );
  }
  return value;
}

export async function enforceRateLimit(
  request: Request,
  limiter: { limit(options: { key: string }): Promise<{ success: boolean }> } | undefined,
  message: string,
  key?: string,
): Promise<void> {
  if (!limiter) {
    throw new Error('A proteção contra tentativas excessivas não está configurada.');
  }
  const clientIp = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  const result = await limiter.limit({ key: key ?? clientIp });
  if (!result.success) {
    throw new HttpError(429, 'RATE_LIMITED', message);
  }
}

export function assertSameOrigin(request: Request, env: Env): void {
  const method = request.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return;

  const origin = request.headers.get('Origin');
  if (!origin) return;

  const requestOrigin = new URL(request.url).origin;
  const allowedOrigins = [requestOrigin, env.APP_ORIGIN].filter(
    (value): value is string => typeof value === 'string' && value.length > 0,
  );
  if (!allowedOrigins.includes(origin)) {
    throw new HttpError(403, 'ORIGIN_NOT_ALLOWED', 'Origem da requisição não permitida.');
  }
}

export function notFound(): Response {
  return json({ error: { code: 'NOT_FOUND', message: 'Endpoint não encontrado.' } }, 404);
}

export function methodNotAllowed(allowed: string[]): Response {
  return json(
    { error: { code: 'METHOD_NOT_ALLOWED', message: 'Método HTTP não permitido.' } },
    405,
    { Allow: allowed.join(', ') },
  );
}
