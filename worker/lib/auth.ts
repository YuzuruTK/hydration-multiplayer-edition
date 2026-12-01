import { verifyJwt } from "./crypto";
import { HttpError } from "./http";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  weightKg: number;
  heightCm: number;
  dailyGoalMl: number;
  tokenVersion?: number;
}

export async function requireAuthenticatedUser(request: Request, env: Env): Promise<AuthenticatedUser> {
  const header = request.headers.get("Authorization") ?? "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    throw new HttpError(401, "AUTH_REQUIRED", "Entre na sua conta para continuar.");
  }

  const token = match[1].trim();
  if (!token || token.length > 4096) {
    throw new HttpError(401, "INVALID_TOKEN", "Sua sessão expirou. Entre novamente.");
  }

  const payload = await verifyJwt(env.JWT_SECRET, token);
  if (!payload) {
    throw new HttpError(401, "INVALID_TOKEN", "Sua sessão expirou. Entre novamente.");
  }

  const user = await env.DB.prepare(
    "SELECT id, name, email, weight_kg AS weightKg, height_cm AS heightCm, daily_goal_ml AS dailyGoalMl, token_version AS tokenVersion FROM users WHERE id = ? LIMIT 1"
  ).bind(payload.sub).first<AuthenticatedUser>();

  if (!user) {
    throw new HttpError(401, "USER_NOT_FOUND", "Conta não encontrada.");
  }
  if ((payload.ver ?? 0) !== (user.tokenVersion ?? 0)) {
    throw new HttpError(401, "INVALID_TOKEN", "Sua sessão expirou. Entre novamente.");
  }
  return user;
}
