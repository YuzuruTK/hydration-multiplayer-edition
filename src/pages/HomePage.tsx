import { ScrollText, Settings2 } from 'lucide-react';
import ActivityLogRow from '../components/ActivityLogRow';
import EmptyState from '../components/EmptyState';
import HourlyWaterChart from '../components/HourlyWaterChart';
import type { HomePageProps } from './types';
import ContainerGrid from './home/ContainerGrid';
import HydrationStation from './home/HydrationStation';

export default function HomePage({
  getGreeting,
  greetingName,
  openGoalModal,
  openChangelog,
  formatMl,
  totalToday,
  goal,
  progress,
  remaining,
  themeConfig,
  ActivityIcon,
  todayLogs,
  state,
  addWater,
  onOpenInventory,
  HomeIcon,
  openEditLog,
  deleteLog,
}: HomePageProps) {
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>{getGreeting()}, {greetingName}</h1>
        </div>
        <div className="page-heading-actions">
          <button type="button" className="button button-soft" onClick={openChangelog}>
            <ScrollText size={16} />
            Novidades
          </button>
          <button type="button" className="button button-soft" onClick={openGoalModal}>
            <Settings2 size={17} />
            Meta diária
          </button>
        </div>
      </div>

      <HydrationStation
        totalToday={totalToday}
        goal={goal}
        progress={progress}
        remaining={remaining}
        formatMl={formatMl}
        themeConfig={themeConfig}
      />

      <ContainerGrid
        containers={state.containers}
        formatMl={formatMl}
        onUse={addWater}
        onOpenInventory={onOpenInventory}
      />

      <section className="content-section home-activity-section">
        <div className="section-heading">
          <div>
            <h2>Consumo por hora</h2>
            <span className="section-side-note">ml registrados hoje</span>
          </div>
        </div>
        <HourlyWaterChart logs={todayLogs} />
      </section>

      <section className="content-section activity-section">
        <div className="section-heading activity-heading">
          <h2>Registros de hoje</h2>
          <span className="activity-count">{todayLogs.length}</span>
        </div>
        {todayLogs.length === 0 ? (
          <EmptyState
            icon={HomeIcon}
            strokeWidth={themeConfig.iconStrokeWidth}
            title="Seu primeiro gole está esperando!"
            description="Quando você registrar água, ela vai aparecer aqui."
          />
        ) : (
          <div className="activity-list">
            {todayLogs.map((log) => (
              <ActivityLogRow
                key={log.id}
                log={log}
                icon={ActivityIcon}
                strokeWidth={themeConfig.iconStrokeWidth}
                formatMl={formatMl}
                onEdit={() => openEditLog(log)}
                onDelete={() => deleteLog(log.id)}
              />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
