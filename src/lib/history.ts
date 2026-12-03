import type { WaterHistoryResponse } from './api';
import type { WaterLog } from '../types';

export const HISTORY_TIME_ZONE = 'America/Sao_Paulo';

export function getDateKey(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: HISTORY_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return values.year + '-' + values.month + '-' + values.day;
}

export function shiftDateKey(dateKey: string, offset: number): string {
  const [year, month, day] = dateKey.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + offset, 12));
  return [String(date.getUTCFullYear()).padStart(4, '0'), String(date.getUTCMonth() + 1).padStart(2, '0'), String(date.getUTCDate()).padStart(2, '0')].join('-');
}

export function buildLocalHistory(logs: WaterLog[], goalMl: number, dayCount: number): WaterHistoryResponse {
  const to = getDateKey(new Date());
  const from = shiftDateKey(to, -(dayCount - 1));
  const totals = new Map<string, { totalMl: number; logsCount: number }>();
  for (let index = 0; index < dayCount; index += 1) totals.set(shiftDateKey(from, index), { totalMl: 0, logsCount: 0 });
  const filteredLogs = logs.filter((log) => {
    const day = totals.get(getDateKey(new Date(log.consumedAt)));
    if (!day) return false;
    day.totalMl += log.amountMl;
    day.logsCount += 1;
    return true;
  });
  const days = Array.from(totals, ([date, values]) => ({
    date, totalMl: values.totalMl, goalMl,
    progressPercent: goalMl > 0 ? Math.round((values.totalMl / goalMl) * 100) : 0,
    logsCount: values.logsCount,
  }));
  const totalMl = days.reduce((sum, day) => sum + day.totalMl, 0);
  const bestDay = days.reduce<(typeof days)[number] | null>((best, day) => !best || day.totalMl > best.totalMl ? day : best, null);
  return {
    from, to, goalMl, totalMl, averageDailyMl: Math.round(totalMl / dayCount),
    goalReachedDays: days.filter((day) => day.totalMl >= goalMl).length,
    bestDay: bestDay && bestDay.totalMl > 0 ? { date: bestDay.date, totalMl: bestDay.totalMl } : null,
    days, logs: filteredLogs,
  };
}

export function formatHistoryDate(dateKey: string, options: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' }): string {
  return new Intl.DateTimeFormat('pt-BR', { ...options, timeZone: HISTORY_TIME_ZONE }).format(new Date(dateKey + 'T12:00:00Z'));
}
