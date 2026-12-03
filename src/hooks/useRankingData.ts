import { useEffect, useState } from 'react';
import { getRanking, type RankingEntry, type RankingPeriod } from '../lib/api';
import { getErrorMessage } from '../lib/errors';

interface Options { userId: string | undefined; isDemoMode: boolean; enabled: boolean; period: RankingPeriod; refreshVersion: number; }
interface Result { entries: RankingEntry[]; currentUser: RankingEntry | null; loading: boolean; error: string; lastRefresh: Date | null; }

export function useRankingData({ userId, isDemoMode, enabled, period, refreshVersion }: Options): Result {
  const [entries, setEntries] = useState<RankingEntry[]>([]);
  const [currentUser, setCurrentUser] = useState<RankingEntry | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  useEffect(() => {
    if (!userId || isDemoMode || !enabled) {
      setEntries([]);
      setCurrentUser(null);
      setError('');
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setError('');
    getRanking(period)
      .then((result) => {
        if (!active) return;
        setEntries(result.entries);
        setCurrentUser(result.currentUser);
        setLastRefresh(new Date());
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setEntries([]);
        setCurrentUser(null);
        setError(getErrorMessage(cause));
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [userId, isDemoMode, enabled, period, refreshVersion]);

  return { entries, currentUser, loading, error, lastRefresh };
}
