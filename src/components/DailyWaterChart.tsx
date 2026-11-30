import type { HistoryDay } from '../lib/api';

interface DailyWaterChartProps {
  days: HistoryDay[];
}

const CHART_HEIGHT = 150;
const LABEL_HEIGHT = 24;
const PLOT_HEIGHT = CHART_HEIGHT - LABEL_HEIGHT;

function formatAxisDate(dateKey: string): string {
  const date = new Date(dateKey + 'T12:00:00Z');
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Sao_Paulo' }).format(date);
}

export default function DailyWaterChart({ days }: DailyWaterChartProps) {
  const maximum = Math.max(500, ...days.map((day) => day.totalMl), ...days.map((day) => day.goalMl));
  const scaleMaximum = Math.ceil(maximum / 500) * 500;
  const goalBottom = days[0] && scaleMaximum > 0
    ? LABEL_HEIGHT + (Math.min(days[0].goalMl / scaleMaximum, 1) * PLOT_HEIGHT)
    : LABEL_HEIGHT;
  const chartWidth = Math.max(620, days.length * 24 + Math.max(0, days.length - 1) * 6 + 12);
  const chartColumns = days.length <= 7 ? 'repeat(7, minmax(0, 1fr))' : 'repeat(' + days.length + ', 24px)';
  const labelInterval = days.length <= 10 ? 1 : days.length <= 30 ? 5 : 15;

  return (
    <div className="daily-history-chart-card">
      <div className="daily-history-chart-legend">
        <span><i className="history-legend-bar" /> Consumo diário</span>
        <span><i className="history-legend-goal" /> Meta atual</span>
        <span className="history-chart-scale">Escala até {scaleMaximum.toLocaleString('pt-BR')} ml</span>
      </div>
      <div className="daily-history-chart-scroll">
        <div
          className="daily-history-chart"
          style={{ width: days.length <= 7 ? '100%' : chartWidth + 'px', height: CHART_HEIGHT + 'px', gridTemplateColumns: chartColumns }}
          role="img"
          aria-label="Consumo diário de água durante o período selecionado"
        >
          <div className="daily-history-goal-line" style={{ bottom: goalBottom + 'px' }}><span>Meta</span></div>
          {days.map((day, index) => {
            const barHeight = Math.max(0, Math.min((day.totalMl / scaleMaximum) * 100, 100));
            const showLabel = index % labelInterval === 0 || index === days.length - 1;

            return (
              <div className="daily-history-bar-column" key={day.date} title={formatAxisDate(day.date) + ': ' + day.totalMl.toLocaleString('pt-BR') + ' ml'}>
                <div className="daily-history-bar-track">
                  <span className="daily-history-bar" style={{ height: barHeight + '%' }} />
                </div>
                <span className="daily-history-bar-label">{showLabel ? formatAxisDate(day.date) : ''}</span>
              </div>
            );
          })}
        </div>
      </div>
      {days.every((day) => day.totalMl === 0) && (
        <p className="hourly-chart-empty">Seus consumos registrados aparecerão aqui.</p>
      )}
    </div>
  );
}
