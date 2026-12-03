import type { RankingEntry, RankingPeriod } from '../../lib/api';

interface DemoParticipant {
  id: string;
  name: string;
  day: number;
  week: number;
  month: number;
  isYou?: boolean;
}

export function buildDemoRanking(totalToday: number, userName: string, period: RankingPeriod): RankingEntry[] {
  const participants: DemoParticipant[] = [
    { id: 'ana', name: 'Ana Clara', day: 2150, week: 12800, month: 48500 },
    { id: 'lucas', name: 'Lucas Martins', day: 1900, week: 11600, month: 43800 },
    { id: 'marina', name: 'Marina Costa', day: 1650, week: 10900, month: 41200 },
    { id: 'pedro', name: 'Pedro Henrique', day: 950, week: 8200, month: 36800 },
    { id: 'bia', name: 'Beatriz Lima', day: 800, week: 7600, month: 33100 },
    { id: 'demo-user', name: userName, day: totalToday, week: totalToday * 4.2, month: totalToday * 17, isYou: true },
  ];
  return participants
    .sort((a, b) => b[period] - a[period])
    .map((entry, index) => ({
      id: entry.id,
      name: entry.name,
      position: index + 1,
      totalMl: entry[period],
      isYou: entry.isYou,
    }));
}
