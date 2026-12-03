import { useEffect, useState } from 'react';
import { getWaterHistory, type WaterHistoryResponse } from '../lib/api';
import type { WaterLog } from '../types';
import { buildLocalHistory, getDateKey, shiftDateKey } from '../lib/history';
import { getErrorMessage } from '../lib/errors';

interface Options { userId: string | undefined; isDemoMode: boolean; enabled: boolean; logs: WaterLog[]; goalMl: number; dayCount: 7 | 30 | 90; refreshVersion: number; }
interface Result { data: WaterHistoryResponse | null; loading: boolean; error: string; lastRefresh: Date | null; }

export function useHistoryData({ userId, isDemoMode, enabled, logs, goalMl, dayCount, refreshVersion }: Options): Result {
  const [data, setData] = useState<WaterHistoryResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  useEffect(() => {
    if (!userId || !enabled) {
      setData(null);
      setError('');
      setLoading(false);
      return;
    }
    const to = getDateKey(new Date());
    const from = shiftDateKey(to, -(dayCount - 1));
    if (isDemoMode) {
      setData(buildLocalHistory(logs, goalMl, dayCount));
      setError('');
      setLastRefresh(new Date());
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setError('');
    getWaterHistory(from, to)
      .then((result) => {
        if (!active) return;
        setData(result);
        setLastRefresh(new Date());
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setData(null);
        setError(getErrorMessage(cause));
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [userId, isDemoMode, enabled, logs, goalMl, dayCount, refreshVersion]);

  return { data, loading, error, lastRefresh };
}
