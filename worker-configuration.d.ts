/// <reference types="@cloudflare/workers-types" />
interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  JWT_SECRET: string;
  AUTH_LOGIN_LIMITER?: {
    limit(options: { key: string }): Promise<{ success: boolean }>;
  };
  AUTH_PASSWORD_RESET_LIMITER?: {
    limit(options: { key: string }): Promise<{ success: boolean }>;
  };
  RESEND_API_KEY?: string;
  RESEND_FROM_EMAIL?: string;
  AUTH_REGISTER_LIMITER?: {
    limit(options: { key: string }): Promise<{ success: boolean }>;
  };
  API_WRITE_LIMITER?: {
    limit(options: { key: string }): Promise<{ success: boolean }>;
  };
  APP_TIME_ZONE?: string;
  APP_ORIGIN?: string;
}
