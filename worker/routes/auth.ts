import { hashPassword, verifyPassword, signJwt } from "../lib/crypto";
import { enforceRateLimit, HttpError, json, readJson, rejectUnknownFields, requireInteger, requireString } from "../lib/http";
import type { AuthenticatedUser } from "../lib/auth";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function emailValue(value: unknown): string {
  const email = requireString(value, "email", 3, 254).toLowerCase();
  if (!EMAIL.test(email)) throw new HttpError(400, "INVALID_EMAIL", "Informe um e-mail válido.");
  return email;
}

function passwordValue(value: unknown): string {
  if (typeof value !== "string" || value.length < 8 || value.length > 128) {
    throw new HttpError(400, "INVALID_PASSWORD", "A senha deve ter entre 8 e 128 caracteres.");
  }
  return value;
}

function responseUser(user: AuthenticatedUser) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    weightKg: user.weightKg,
    heightCm: user.heightCm,
    dailyGoalMl: user.dailyGoalMl,
  };
}

export async function register(request: Request, env: Env): Promise<Response> {
  await enforceRateLimit(request, env.AUTH_REGISTER_LIMITER, "Muitas tentativas de cadastro. Tente novamente mais tarde.");
  const body = await readJson(request);
  rejectUnknownFields(body, ["name", "email", "password", "weightKg", "heightCm"]);
  const name = requireString(body.name, "name", 1, 60);
  const email = emailValue(body.email);
  const password = passwordValue(body.password);
  const weightKg = body.weightKg === undefined ? 70 : requireInteger(body.weightKg, "weightKg", 30, 250);
  const heightCm = body.heightCm === undefined ? 170 : requireInteger(body.heightCm, "heightCm", 100, 250);
  const goal = Math.min(6000, Math.round(weightKg * 35));
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const passwordHash = await hashPassword(password);

  try {
    await env.DB.batch([
      env.DB.prepare("INSERT INTO users (id, name, email, password_hash, weight_kg, height_cm, daily_goal_ml, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
        .bind(id, name, email, passwordHash, weightKg, heightCm, goal, createdAt),
      env.DB.prepare("INSERT INTO containers (id, user_id, name, volume_ml, kind, created_at) VALUES (?, ?, 'Copo', 200, 'glass', ?), (?, ?, 'Garrafa', 500, 'bottle', ?), (?, ?, 'Squeeze', 750, 'bottle', ?)")
        .bind(crypto.randomUUID(), id, createdAt, crypto.randomUUID(), id, createdAt, crypto.randomUUID(), id, createdAt),
    ]);
  } catch (error) {
    const cause = error instanceof Error ? error.cause : undefined;
    const causeMessage = cause instanceof Error
      ? cause.message
      : typeof cause === "string"
        ? cause
        : "";
    const message = [
      error instanceof Error ? error.message : String(error),
      causeMessage,
    ].join(" ").toLowerCase();

    if (message.includes("unique")) {
      throw new HttpError(409, "EMAIL_EXISTS", "Este e-mail já está cadastrado.");
    }
    if (message.includes("no such table") || message.includes("no such column")) {
      console.error("Registration blocked because the D1 schema is missing or outdated.");
      throw new HttpError(
        503,
        "DATABASE_NOT_INITIALIZED",
        "O banco de dados ainda não foi inicializado corretamente. Avise a equipe responsável para aplicar as migrations do D1.",
      );
    }
    console.error("D1 account registration failed.");
    throw error;
  }

  return json({ user: { id, name, email, weightKg, heightCm, dailyGoalMl: goal } }, 201);
}

export async function login(request: Request, env: Env): Promise<Response> {
  await enforceRateLimit(request, env.AUTH_LOGIN_LIMITER, "Muitas tentativas de login. Aguarde um minuto e tente novamente.");
  const body = await readJson(request);
  rejectUnknownFields(body, ["email", "password"]);
  const email = emailValue(body.email);
  const password = passwordValue(body.password);
  const user = await env.DB.prepare("SELECT id, name, email, password_hash AS passwordHash, weight_kg AS weightKg, height_cm AS heightCm, daily_goal_ml AS dailyGoalMl, token_version AS tokenVersion FROM users WHERE email = ? LIMIT 1")
    .bind(email).first<AuthenticatedUser & { passwordHash: string; tokenVersion: number }>();

  const dummy = "pbkdf2:100000:AAAAAAAAAAAAAAAAAAAAAA==:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=";
  const valid = await verifyPassword(password, user?.passwordHash ?? dummy);
  if (!user || !valid) {
    throw new HttpError(401, "INVALID_CREDENTIALS", "E-mail ou senha incorretos.");
  }

  const token = await signJwt(env.JWT_SECRET, user.id, user.tokenVersion ?? 0);
  return json({ token, tokenType: "Bearer", user: responseUser(user) });
}

export async function getAuthSession(request: Request, env: Env): Promise<Response> {
  try {
    const user = await (await import("../lib/auth")).requireAuthenticatedUser(request, env);
    return json({ authenticated: true, user: responseUser(user) });
  } catch (error) {
    if (error instanceof HttpError && error.status === 401) {
      return json({ authenticated: false, user: null });
    }
    throw error;
  }
}

// JWTs are stateless. Logout clears the token in the client; server-side revocation
// requires a future session store or token denylist.
export function logout(): Response {
  return json({ success: true });
}


const RESET_TOKEN_TTL_MINUTES = 15;
const GENERIC_RESET_MESSAGE = "Se o e-mail estiver cadastrado, você receberá um link para redefinir sua senha.";

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function hashResetToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return toHex(new Uint8Array(digest));
}

function escapeHtml(value: string): string {
  const entities: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return value.replace(/[&<>"']/g, (character) => entities[character] ?? character);
}

async function sendPasswordResetEmail(env: Env, email: string, name: string, resetUrl: string): Promise<void> {
  if (!env.RESEND_API_KEY || !env.RESEND_FROM_EMAIL) {
    throw new Error("Resend is not configured.");
  }

  const safeName = escapeHtml(name);
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.RESEND_FROM_EMAIL,
      to: [email],
      subject: "Redefinição de senha do Hydration",
      html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;color:#17212b;line-height:1.6"><h1 style="font-size:22px">Redefinição de senha</h1><p>Olá, ${safeName}.</p><p>Recebemos uma solicitação para redefinir a senha da sua conta no Hydration.</p><p style="margin:28px 0"><a href="${resetUrl}" style="background:#167c80;color:#fff;padding:12px 20px;border-radius:7px;text-decoration:none;font-weight:bold">Redefinir minha senha</a></p><p>O link expira em ${RESET_TOKEN_TTL_MINUTES} minutos e só pode ser utilizado uma vez.</p><p>Se você não solicitou a redefinição, ignore este e-mail. Sua senha atual continuará válida.</p></div>`,
      text: `Olá, ${name}.\n\nRecebemos uma solicitação para redefinir a senha da sua conta no Hydration. Acesse o link abaixo em até ${RESET_TOKEN_TTL_MINUTES} minutos:\n\n${resetUrl}\n\nSe você não solicitou a redefinição, ignore este e-mail.`,
    }),
  });

  if (!response.ok) {
    throw new Error("Resend rejected the password reset email.");
  }
}

export async function requestPasswordReset(request: Request, env: Env): Promise<Response> {
  await enforceRateLimit(
    request,
    env.AUTH_PASSWORD_RESET_LIMITER,
    "Muitas solicitações de recuperação. Aguarde um minuto e tente novamente.",
  );

  const body = await readJson(request);
  rejectUnknownFields(body, ["email"]);
  const email = emailValue(body.email);
  const user = await env.DB.prepare("SELECT id, name, email FROM users WHERE email = ? LIMIT 1")
    .bind(email).first<{ id: string; name: string; email: string }>();

  if (!user) return json({ message: GENERIC_RESET_MESSAGE });

  const tokenBytes = crypto.getRandomValues(new Uint8Array(32));
  const token = toHex(tokenBytes);
  const tokenHash = await hashResetToken(token);
  const now = new Date();
  const createdAt = now.toISOString();
  const expiresAt = new Date(now.getTime() + RESET_TOKEN_TTL_MINUTES * 60_000).toISOString();
  await env.DB.batch([
    env.DB.prepare("UPDATE password_reset_tokens SET used_at = ? WHERE user_id = ? AND used_at IS NULL")
      .bind(createdAt, user.id),
    env.DB.prepare("INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?)")
      .bind(crypto.randomUUID(), user.id, tokenHash, expiresAt, createdAt),
  ]);

  const origin = env.APP_ORIGIN ?? "https://hydra.buron.dev";
  const resetUrl = new URL("/", origin);
  resetUrl.searchParams.set("reset", token);

  try {
    await sendPasswordResetEmail(env, user.email, user.name, resetUrl.toString());
  } catch {
    // Keep the response identical for existing and unknown accounts.
    console.error("Password reset email delivery failed.");
  }

  return json({ message: GENERIC_RESET_MESSAGE });
}

export async function resetPassword(request: Request, env: Env): Promise<Response> {
  await enforceRateLimit(
    request,
    env.AUTH_PASSWORD_RESET_LIMITER,
    "Muitas tentativas de redefinição. Aguarde um minuto e tente novamente.",
  );

  const body = await readJson(request);
  rejectUnknownFields(body, ["token", "password"]);
  const token = requireString(body.token, "token", 64, 64);
  const password = passwordValue(body.password);
  if (!/^[a-f0-9]{64}$/.test(token)) {
    throw new HttpError(400, "INVALID_RESET_TOKEN", "Este link de redefinição é inválido ou expirou.");
  }

  const tokenHash = await hashResetToken(token);
  const now = new Date().toISOString();
  const reset = await env.DB.prepare(
    "SELECT user_id AS userId FROM password_reset_tokens WHERE token_hash = ? AND used_at IS NULL AND expires_at > ? LIMIT 1",
  ).bind(tokenHash, now).first<{ userId: string }>();

  if (!reset) {
    throw new HttpError(400, "INVALID_RESET_TOKEN", "Este link de redefinição é inválido ou expirou.");
  }

  const passwordHash = await hashPassword(password);
  const results = await env.DB.batch([
    env.DB.prepare(
      "UPDATE users SET password_hash = ?, token_version = token_version + 1 WHERE id = ? AND EXISTS (SELECT 1 FROM password_reset_tokens WHERE token_hash = ? AND user_id = ? AND used_at IS NULL AND expires_at > ?)",
    ).bind(passwordHash, reset.userId, tokenHash, reset.userId, now),
    env.DB.prepare(
      "UPDATE password_reset_tokens SET used_at = ? WHERE token_hash = ? AND user_id = ? AND used_at IS NULL AND expires_at > ?",
    ).bind(now, tokenHash, reset.userId, now),
    env.DB.prepare("UPDATE password_reset_tokens SET used_at = ? WHERE user_id = ? AND used_at IS NULL")
      .bind(now, reset.userId),
  ]);

  if (!results[0]?.meta?.changes) {
    throw new HttpError(400, "INVALID_RESET_TOKEN", "Este link de redefinição é inválido ou expirou.");
  }

  return json({ message: "Senha redefinida com sucesso. Entre com sua nova senha." });
}
