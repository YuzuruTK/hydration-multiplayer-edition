import type { AuthenticatedUser } from '../lib/auth';
import { getDateKey, getDateKeyDistance, getDateRange, parseDateKey, getTodayRange } from '../lib/time';
import { HttpError, json, readJson, rejectUnknownFields, requireString } from '../lib/http';

interface WaterLogRow {
  id: string;
  containerId: string | null;
  containerName: string;
  amountMl: number;
  consumedAt: string;
}

export async function getTodayWater(env: Env, user: AuthenticatedUser): Promise<Response> {
  const timeZone = env.APP_TIME_ZONE || 'America/Sao_Paulo';
  const range = getTodayRange(new Date(), timeZone);
  const result = await env.DB.prepare(
    'SELECT id, container_id AS containerId, container_name_snapshot AS containerName, ' +
    'amount_ml AS amountMl, consumed_at AS consumedAt FROM water_logs ' +
    'WHERE user_id = ? AND consumed_at >= ? AND consumed_at < ? ORDER BY consumed_at DESC',
  ).bind(user.id, range.start, range.end).all<WaterLogRow>();

  const logs = result.results;
  const consumedMl = logs.reduce((total, log) => total + log.amountMl, 0);
  return json({
    date: range.start.slice(0, 10),
    goalMl: user.dailyGoalMl,
    consumedMl,
    remainingMl: Math.max(user.dailyGoalMl - consumedMl, 0),
    progressPercent: user.dailyGoalMl > 0 ? Math.round((consumedMl / user.dailyGoalMl) * 100) : 0,
    logs,
  });
}

export async function getWaterHistory(
  request: Request,
  env: Env,
  user: AuthenticatedUser,
): Promise<Response> {
  const params = new URL(request.url).searchParams;
  const from = params.get('from') ?? '';
  const to = params.get('to') ?? '';
  const fromParts = parseDateKey(from);
  const toParts = parseDateKey(to);

  if (!fromParts || !toParts) {
    throw new HttpError(400, 'INVALID_DATE_RANGE', 'Informe as datas no formato AAAA-MM-DD.');
  }

  const dayDistance = getDateKeyDistance(from, to);
  if (dayDistance === null || dayDistance < 0) {
    throw new HttpError(400, 'INVALID_DATE_RANGE', 'A data inicial deve ser anterior ou igual à data final.');
  }
  if (dayDistance >= 90) {
    throw new HttpError(400, 'DATE_RANGE_TOO_LARGE', 'O histórico permite consultar até 90 dias por vez.');
  }

  const timeZone = env.APP_TIME_ZONE || 'America/Sao_Paulo';
  const range = getDateRange(from, to, timeZone);
  const result = await env.DB.prepare(
    'SELECT id, container_id AS containerId, container_name_snapshot AS containerName, ' +
    'amount_ml AS amountMl, consumed_at AS consumedAt FROM water_logs ' +
    'WHERE user_id = ? AND consumed_at >= ? AND consumed_at < ? ORDER BY consumed_at ASC',
  ).bind(user.id, range.start, range.end).all<WaterLogRow>();

  const dayCount = dayDistance + 1;
  const totalsByDay = new Map<string, { totalMl: number; logsCount: number }>();
  const date = new Date(Date.UTC(fromParts.year, fromParts.month - 1, fromParts.day, 12));

  for (let index = 0; index < dayCount; index += 1) {
    const key = [
      String(date.getUTCFullYear()).padStart(4, '0'),
      String(date.getUTCMonth() + 1).padStart(2, '0'),
      String(date.getUTCDate()).padStart(2, '0'),
    ].join('-');
    totalsByDay.set(key, { totalMl: 0, logsCount: 0 });
    date.setUTCDate(date.getUTCDate() + 1);
  }

  for (const log of result.results) {
    const key = getDateKey(new Date(log.consumedAt), timeZone);
    const day = totalsByDay.get(key);
    if (!day) continue;
    day.totalMl += log.amountMl;
    day.logsCount += 1;
  }

  const days = Array.from(totalsByDay, ([dateKey, values]) => ({
    date: dateKey,
    totalMl: values.totalMl,
    goalMl: user.dailyGoalMl,
    progressPercent: user.dailyGoalMl > 0
      ? Math.round((values.totalMl / user.dailyGoalMl) * 100)
      : 0,
    logsCount: values.logsCount,
  }));
  const totalMl = days.reduce((total, day) => total + day.totalMl, 0);
  const bestDay = days.reduce<(typeof days)[number] | null>(
    (best, day) => !best || day.totalMl > best.totalMl ? day : best,
    null,
  );

  return json({
    from,
    to,
    goalMl: user.dailyGoalMl,
    totalMl,
    averageDailyMl: Math.round(totalMl / dayCount),
    goalReachedDays: days.filter((day) => day.totalMl >= user.dailyGoalMl).length,
    bestDay: bestDay && bestDay.totalMl > 0
      ? { date: bestDay.date, totalMl: bestDay.totalMl }
      : null,
    days,
    logs: result.results,
  });
}

export async function createWaterLog(
  request: Request,
  env: Env,
  user: AuthenticatedUser,
): Promise<Response> {
  const body = await readJson(request);
  rejectUnknownFields(body, ['containerId']);
  const containerId = requireString(body.containerId, 'containerId', 1, 80);
  const container = await env.DB.prepare(
    'SELECT id, name, volume_ml AS amountMl FROM containers ' +
    'WHERE id = ? AND user_id = ? LIMIT 1',
  ).bind(containerId, user.id).first<{ id: string; name: string; amountMl: number }>();

  if (!container) throw new HttpError(404, 'CONTAINER_NOT_FOUND', 'Recipiente não encontrado.');

  const log: WaterLogRow = {
    id: crypto.randomUUID(),
    containerId: container.id,
    containerName: container.name,
    amountMl: container.amountMl,
    consumedAt: new Date().toISOString(),
  };

  await env.DB.prepare(
    'INSERT INTO water_logs (id, user_id, container_id, container_name_snapshot, amount_ml, consumed_at) ' +
    'VALUES (?, ?, ?, ?, ?, ?)',
  ).bind(log.id, user.id, log.containerId, log.containerName, log.amountMl, log.consumedAt).run();

  return json({ log }, 201);
}

export async function updateWaterLog(
  request: Request,
  env: Env,
  user: AuthenticatedUser,
  logId: string,
): Promise<Response> {
  const body = await readJson(request);
  rejectUnknownFields(body, ['consumedAt']);
  const consumedAtInput = requireString(body.consumedAt, 'consumedAt', 20, 40);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(consumedAtInput)) {
    throw new HttpError(400, 'INVALID_CONSUMED_AT', 'Informe uma data e horário ISO 8601 válidos.');
  }
  const consumedAtDate = new Date(consumedAtInput);
  if (Number.isNaN(consumedAtDate.getTime())) {
    throw new HttpError(400, 'INVALID_CONSUMED_AT', 'Informe uma data e horário válidos.');
  }

  const current = await env.DB.prepare(
    'SELECT id, container_id AS containerId, container_name_snapshot AS containerName, ' +
    'amount_ml AS amountMl FROM water_logs WHERE id = ? AND user_id = ? LIMIT 1',
  ).bind(logId, user.id).first<Omit<WaterLogRow, 'consumedAt'>>();

  if (!current) {
    throw new HttpError(404, 'WATER_LOG_NOT_FOUND', 'Registro de consumo não encontrado.');
  }

  const consumedAt = consumedAtDate.toISOString();
  await env.DB.prepare(
    'UPDATE water_logs SET consumed_at = ? WHERE id = ? AND user_id = ?',
  ).bind(consumedAt, logId, user.id).run();

  return json({ log: { ...current, consumedAt } });
}

export async function removeWaterLog(
  env: Env,
  user: AuthenticatedUser,
  logId: string,
): Promise<Response> {
  const result = await env.DB.prepare(
    'DELETE FROM water_logs WHERE id = ? AND user_id = ?',
  ).bind(logId, user.id).run();

  if (result.meta.changes === 0) {
    throw new HttpError(404, 'WATER_LOG_NOT_FOUND', 'Registro de consumo não encontrado.');
  }
  return json({ success: true });
}
