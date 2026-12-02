import { describe, expect, it, vi } from 'vitest';
import { hashPassword, signJwt, verifyJwt, verifyPassword } from '../worker/lib/crypto';
import {
  assertSameOrigin,
  enforceRateLimit,
  HttpError,
  readJson,
  rejectUnknownFields,
  requireInteger,
} from '../worker/lib/http';
import type { AuthenticatedUser } from '../worker/lib/auth';
import { updateProfile } from '../worker/routes/profile';
import { createWaterLog } from '../worker/routes/water';
import { getRanking } from '../worker/routes/ranking';

const SECRET = 'a-secure-test-secret-with-at-least-32-bytes';
const USER: AuthenticatedUser = {
  id: 'user-123',
  name: 'Teste',
  email: 'teste@example.com',
  weightKg: 70,
  heightCm: 175,
  dailyGoalMl: 2450,
};

function jsonRequest(body: unknown, url = 'https://hydra.test/api/test'): Request {
  return new Request(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

describe('autenticação e tokens', () => {
  it('gera hash de senha com salt e valida apenas a senha correta', async () => {
    const hash = await hashPassword('senha-segura-123');
    expect(hash).toMatch(/^pbkdf2:100000:/);
    expect(await verifyPassword('senha-segura-123', hash)).toBe(true);
    expect(await verifyPassword('outra-senha-123', hash)).toBe(false);
  });

  it('rejeita hashes malformados ou com custo abaixo do mínimo aceito', async () => {
    expect(await verifyPassword('senha-segura-123', 'invalido')).toBe(false);
    expect(await verifyPassword('senha-segura-123', 'pbkdf2:1:AA==:AA==')).toBe(false);
  });

  it('assina e valida JWT com claims e validade de 24 horas', async () => {
    const token = await signJwt(SECRET, USER.id);
    const payload = await verifyJwt(SECRET, token);
    expect(payload?.sub).toBe(USER.id);
    expect(payload?.exp).toBe(payload?.iat! + 86400);
  });

  it('inclui a versão da sessão no JWT para revogar sessões antigas', async () => {
    const first = await signJwt(SECRET, USER.id, 0);
    const afterReset = await signJwt(SECRET, USER.id, 1);
    expect((await verifyJwt(SECRET, first))?.ver).toBe(0);
    expect((await verifyJwt(SECRET, afterReset))?.ver).toBe(1);
  });

  it('rejeita assinatura adulterada, secret fraco e token expirado', async () => {
    const token = await signJwt(SECRET, USER.id);
    const parts = token.split('.');
    parts[2] = (parts[2][0] === 'A' ? 'B' : 'A') + parts[2].slice(1);
    expect(await verifyJwt(SECRET, parts.join('.'))).toBeNull();
    expect(await verifyJwt('secret-fraco', token)).toBeNull();
    await expect(signJwt('secret-fraco', USER.id)).rejects.toThrow();

    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date('2026-11-30T12:00:00.000Z'));
      const expiringToken = await signJwt(SECRET, USER.id);
      vi.setSystemTime(new Date('2026-12-01T13:00:01.000Z'));
      expect(await verifyJwt(SECRET, expiringToken)).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('validação HTTP', () => {
  it('aceita somente objeto JSON e content-type correto', async () => {
    await expect(readJson(jsonRequest({ name: 'Teste' }))).resolves.toEqual({ name: 'Teste' });
    await expect(readJson(new Request('https://hydra.test/api', {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: '{}',
    }))).rejects.toMatchObject({ status: 415 });
    await expect(readJson(jsonRequest([]))).rejects.toMatchObject({ status: 400 });
    await expect(readJson(new Request('https://hydra.test/api', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{',
    }))).rejects.toMatchObject({ status: 400 });
  });

  it('limita o corpo JSON mesmo sem Content-Length', async () => {
    const oversized = jsonRequest({ value: 'x'.repeat(17_000) });
    await expect(readJson(oversized)).rejects.toMatchObject({ status: 413 });
  });

  it('rejeita campos desconhecidos e valores numéricos coercíveis', () => {
    expect(() => rejectUnknownFields({ name: 'Teste', admin: true }, ['name'])).toThrow(HttpError);
    expect(() => requireInteger('250', 'weightKg', 30, 250)).toThrow(HttpError);
    expect(() => requireInteger(2.5, 'amountMl', 1, 5000)).toThrow(HttpError);
    expect(requireInteger(250, 'weightKg', 30, 250)).toBe(250);
  });

  it('bloqueia origem externa em requisições que alteram dados', () => {
    const request = new Request('https://hydra.test/api/me', {
      method: 'PATCH',
      headers: { Origin: 'https://attacker.test' },
    });
    expect(() => assertSameOrigin(request, { APP_ORIGIN: 'https://hydra.test' } as Env)).toThrow(HttpError);
  });

  it('aplica o limite de tentativas por IP', async () => {
    const limiter = { limit: vi.fn().mockResolvedValue({ success: false }) };
    const request = new Request('https://hydra.test/api/auth/login', {
      method: 'POST',
      headers: { 'CF-Connecting-IP': '203.0.113.8' },
    });
    await expect(enforceRateLimit(request, limiter, 'Tente novamente.')).rejects.toMatchObject({ status: 429 });
    expect(limiter.limit).toHaveBeenCalledWith({ key: '203.0.113.8' });
  });
});

describe('isolamento de dados por usuário', () => {
  it('atualiza o perfil usando somente o ID do usuário autenticado', async () => {
    const calls: Array<{ sql: string; values: unknown[] }> = [];
    const updated = { ...USER, name: 'Novo nome' };
    const env = {
      DB: {
        prepare(sql: string) {
          return {
            bind(...values: unknown[]) {
              calls.push({ sql, values });
              return {
                run: async () => ({ success: true }),
                first: async () => updated,
              };
            },
          };
        },
      },
    } as unknown as Env;

    const response = await updateProfile(jsonRequest({ name: 'Novo nome' }), env, USER);
    expect(response.status).toBe(200);
    expect(calls[0].sql).toContain('WHERE id = ?');
    expect(calls[0].values.at(-1)).toBe(USER.id);
  });

  it('aceita meta diária mínima de 100 ml e rejeita valores menores', async () => {
    const env = {
      DB: {
        prepare() {
          return {
            bind() {
              return {
                async run() {},
                async first() { return { ...USER, dailyGoalMl: 100 }; },
              };
            },
          };
        },
      },
    } as unknown as Env;
    const response = await updateProfile(jsonRequest({ dailyGoalMl: 100 }), env, USER);
    expect(response.status).toBe(200);
    await expect(updateProfile(jsonRequest({ dailyGoalMl: 99 }), env, USER)).rejects.toMatchObject({ status: 400 });
  });

  it('não permite registrar consumo usando recipiente de outro usuário', async () => {
    let query = '';
    let values: unknown[] = [];
    const env = {
      DB: {
        prepare(sql: string) {
          query = sql;
          return {
            bind(...args: unknown[]) {
              values = args;
              return { first: async () => null };
            },
          };
        },
      },
    } as unknown as Env;

    await expect(createWaterLog(jsonRequest({ containerId: 'container-de-outra-conta' }), env, USER))
      .rejects.toMatchObject({ status: 404 });
    expect(query).toContain('WHERE id = ? AND user_id = ?');
    expect(values).toEqual(['container-de-outra-conta', USER.id]);
  });

  it('retorna o ranking no formato esperado para o período solicitado', async () => {
    const env = {
      APP_TIME_ZONE: 'America/Sao_Paulo',
      DB: {
        prepare() {
          return {
            bind() {
              return {
                all: async () => ({ results: [{ id: USER.id, name: USER.name, totalMl: 1200 }] }),
                first: async () => ({ id: USER.id, name: USER.name, totalMl: 1200, position: 1 }),
              };
            },
          };
        },
      },
    } as unknown as Env;
    const request = new Request('https://hydra.test/api/ranking?period=day');
    const response = await getRanking(request, env, USER);
    const body = await response.json() as { period: string; entries: unknown[]; currentUser: { id: string } };
    expect(body.period).toBe('day');
    expect(body.entries).toHaveLength(1);
    expect(body.currentUser.id).toBe(USER.id);
  });
});
