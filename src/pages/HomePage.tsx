import { ScrollText, Settings2 } from 'lucide-react';
import ActivityLogRow from '../components/ActivityLogRow';
import EmptyState from '../components/EmptyState';
import HourlyWaterChart from '../components/HourlyWaterChart';
import HydrationCabinet from '../components/cabinet/HydrationCabinet';
import ShelfLevel from '../components/cabinet/ShelfLevel';
import ShelfList from '../components/cabinet/ShelfList';
import ShelfSurface from '../components/cabinet/ShelfSurface';
import type { ContainerKind } from '../types';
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
  openEditContainer,
  removeContainer,
  openNewContainer,
  HomeIcon,
  openEditLog,
  deleteLog,
}: HomePageProps) {
  const getContainerIcon = (kind: ContainerKind) => (
    kind === 'bottle'
      ? themeConfig.icons.containerBottle
      : kind === 'cup'
        ? themeConfig.icons.containerCup
        : themeConfig.icons.containerGlass
  );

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

      <section className="hydration-workspace" aria-label="Armário de hidratação">
        <HydrationCabinet label="Armário de hidratação">
          <ShelfList>
            <ContainerGrid
              containers={state.containers}
              formatMl={formatMl}
              getIcon={getContainerIcon}
              onAdd={addWater}
              onEdit={openEditContainer}
              onDelete={removeContainer}
              onCreate={openNewContainer}
            />

            <ShelfLevel label="Consumo por hora" className="container-shelf-content">
              <div className="content-section hourly-chart-section">
                <div className="section-heading">
                  <h2>Consumo por hora</h2>
                  <span className="section-side-note">ml registrados hoje</span>
                </div>
                <HourlyWaterChart logs={todayLogs} />
              </div>
              <ShelfSurface />
            </ShelfLevel>

            <ShelfLevel label="Registros de hoje" className="container-shelf-content">
              <div className="content-section activity-section">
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
              </div>
              <ShelfSurface />
            </ShelfLevel>
          </ShelfList>
        </HydrationCabinet>
      </section>
    </>
  );
}
