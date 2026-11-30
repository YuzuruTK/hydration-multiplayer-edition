import type { ContainerKind, User, WaterContainer, WaterLog } from '../types';

const TOKEN_KEY = 'hydration-session-token-v1';

export interface ApiUser extends User {
  dailyGoalMl: number;
}

export interface TodayWaterResponse {
  date: string;
  goalMl: number;
  consumedMl: number;
  remainingMl: number;
  progressPercent: number;
  logs: WaterLog[];
}

export type RankingPeriod = 'day' | 'week' | 'month';

export interface RankingEntry {
  id: string;
  name: string;
  position: number;
  totalMl: number;
  isYou?: boolean;
}

export interface RankingResponse {
  period: RankingPeriod;
  startsAt: string;
  endsAt: string;
  entries: RankingEntry[];
  currentUser: RankingEntry | null;
}

export interface HistoryDay {
  date: string;
  totalMl: number;
  goalMl: number;
  progressPercent: number;
  logsCount: number;
}

export interface WaterHistoryResponse {
  from: string;
  to: string;
  goalMl: number;
  totalMl: number;
  averageDailyMl: number;
  goalReachedDays: number;
  bestDay: { date: string; totalMl: number } | null;
  days: HistoryDay[];
  logs: WaterLog[];
}

export interface AccountData {
  user: ApiUser;
  containers: WaterContainer[];
  today: TodayWaterResponse;
}

interface ApiErrorBody {
  error?: {
    message?: string;
    code?: string;
  };
}

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

function getToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function setToken(token: string): void {
  try {
    window.localStorage.setItem(TOKEN_KEY, token);
  } catch {
    throw new ApiError(0, 'Não foi possível salvar a sessão neste navegador.');
  }
}

export function clearSessionToken(): void {
  try {
    window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // A sessão em memória continua encerrada mesmo se o armazenamento estiver indisponível.
  }
}

async function request<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    body?: unknown;
    authenticated?: boolean;
  } = {},
): Promise<T> {
  const headers = new Headers({ Accept: 'application/json' });
  if (options.body !== undefined) headers.set('Content-Type', 'application/json');

  const token = options.authenticated === false ? null : getToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(path, {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new ApiError(0, 'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.');
  }

  const payload = await response.json().catch(() => null) as ApiErrorBody | null;
  if (!response.ok) {
    if (response.status === 401 && options.authenticated !== false) {
      clearSessionToken();
      window.dispatchEvent(new Event('hydration:session-expired'));
    }
    throw new ApiError(
      response.status,
      payload?.error?.message ?? 'O servidor não conseguiu concluir a solicitação.',
      payload?.error?.code,
    );
  }

  return payload as unknown as T;
}

export async function registerAccount(data: {
  name: string;
  email: string;
  password: string;
  weightKg: number;
}): Promise<void> {
  await request('/api/auth/register', {
    method: 'POST',
    authenticated: false,
    body: data,
  });
}

export async function login(email: string, password: string): Promise<ApiUser> {
  clearSessionToken();
  const result = await request<{ token: string; user: ApiUser }>('/api/auth/login', {
    method: 'POST',
    authenticated: false,
    body: { email, password },
  });
  setToken(result.token);
  return result.user;
}

export async function restoreSession(): Promise<ApiUser | null> {
  if (!getToken()) return null;

  try {
    const result = await request<{ authenticated: boolean; user: ApiUser | null }>('/api/auth/session');
    if (!result.authenticated || !result.user) {
      clearSessionToken();
      return null;
    }
    return result.user;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

export async function logout(): Promise<void> {
  try {
    if (getToken()) {
      await request<{ success: boolean }>('/api/auth/logout', { method: 'POST' });
    }
  } finally {
    clearSessionToken();
  }
}

export async function loadAccountData(): Promise<AccountData> {
  const [profile, containers, today] = await Promise.all([
    request<{ user: ApiUser }>('/api/me'),
    request<{ containers: WaterContainer[] }>('/api/containers'),
    request<TodayWaterResponse>('/api/water/today'),
  ]);

  return {
    user: profile.user,
    containers: containers.containers,
    today,
  };
}

export async function updateProfile(data: {
  name?: string;
  weightKg?: number;
  heightCm?: number;
  dailyGoalMl?: number;
}): Promise<ApiUser> {
  const result = await request<{ user: ApiUser }>('/api/me', { method: 'PATCH', body: data });
  return result.user;
}

export async function createContainer(data: {
  name: string;
  amountMl: number;
  kind: ContainerKind;
}): Promise<WaterContainer> {
  const result = await request<{ container: WaterContainer }>('/api/containers', {
    method: 'POST',
    body: data,
  });
  return result.container;
}

export async function updateContainer(
  id: string,
  data: { name: string; amountMl: number; kind: ContainerKind },
): Promise<WaterContainer> {
  const result = await request<{ container: WaterContainer }>(`/api/containers/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: data,
  });
  return result.container;
}

export async function deleteContainer(id: string): Promise<void> {
  await request(`/api/containers/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function createWaterLog(containerId: string): Promise<WaterLog> {
  const result = await request<{ log: WaterLog }>('/api/water', {
    method: 'POST',
    body: { containerId },
  });
  return result.log;
}

export async function updateWaterLog(id: string, consumedAt: string): Promise<WaterLog> {
  const result = await request<{ log: WaterLog }>(`/api/water/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: { consumedAt },
  });
  return result.log;
}

export async function deleteWaterLog(id: string): Promise<void> {
  await request(`/api/water/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function getRanking(period: RankingPeriod): Promise<RankingResponse> {
  return request<RankingResponse>(`/api/ranking?period=${period}`);
}

export async function getWaterHistory(from: string, to: string): Promise<WaterHistoryResponse> {
  const params = new URLSearchParams({ from, to });
  return request<WaterHistoryResponse>(`/api/water/history?${params.toString()}`);
}


export async function requestPasswordReset(email: string): Promise<void> {
  await request<{ message: string }>('/api/auth/forgot-password', {
    method: 'POST',
    authenticated: false,
    body: { email },
  });
}

export async function resetPassword(token: string, password: string): Promise<void> {
  await request<{ message: string }>('/api/auth/reset-password', {
    method: 'POST',
    authenticated: false,
    body: { token, password },
  });
}
