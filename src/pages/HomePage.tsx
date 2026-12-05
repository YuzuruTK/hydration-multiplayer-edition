import { ScrollText, Settings2 } from 'lucide-react';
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
  state,
  addWater,
  onOpenInventory,
}: HomePageProps) {
  return (
    <div className="home-screen">
      <div className="page-heading home-screen-heading">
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
    </div>
  );
}
