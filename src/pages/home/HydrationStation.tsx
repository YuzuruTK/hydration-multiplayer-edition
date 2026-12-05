import { Check } from 'lucide-react';
import ArcaneSpring from '../../components/ArcaneSpring';
import type { ThemeConfig } from '../../theme/themeConfig';

interface HydrationStationProps {
  totalToday: number;
  goal: number;
  progress: number;
  remaining: number;
  formatMl: (amount: number) => string;
  themeConfig: ThemeConfig;
}

export default function HydrationStation({
  totalToday,
  goal,
  progress,
  remaining,
  formatMl,
  themeConfig,
}: HydrationStationProps) {
  const progressValue = Math.min(Math.max(progress, 0), 100);

  return (
    <section className="hydration-station" aria-label="Progresso da hidratação diária">
      <div className="hydration-counter">
        <div className="hydration-progress">
          <span className="hydration-station-kicker">
            <span className="kicker-dot" />
            SUA META DE HOJE
          </span>
          <strong className="hydration-station-total">{formatMl(totalToday)}</strong>
          <span className="hydration-station-goal">de {formatMl(goal)} da meta diária</span>
          <div
            className="hydration-station-track"
            role="progressbar"
            aria-label="Progresso da meta diária"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progressValue)}
          >
            <span className="hydration-station-fill" style={{ width: progressValue + '%' }} />
          </div>
          <div className="hydration-station-foot">
            <strong>{Math.round(progress)}% concluído</strong>
            <span>{remaining > 0 ? formatMl(remaining) + ' restantes' : 'Meta alcançada!'}</span>
          </div>
          {totalToday >= goal && (
            <div className="goal-reached">
              <Check size={15} />
              Você chegou à sua meta de hoje!
            </div>
          )}
        </div>
        <ArcaneSpring progress={progressValue} themeName={themeConfig.name} />
      </div>
    </section>
  );
}
