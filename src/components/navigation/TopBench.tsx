import { CalendarDays, LogOut, Package, Settings2, UserRound } from 'lucide-react';
import { useTheme } from '../../theme/ThemeProvider';

type MainScreen = 'home' | 'inventory' | 'ranking' | 'history' | 'settings' | 'profile';

interface TopBenchProps {
  screen: MainScreen;
  onNavigate: (screen: MainScreen) => void;
  userName: string;
  onProfile: () => void;
  onLogout: () => void | Promise<void>;
}

export default function TopBench({
  screen,
  onNavigate,
  userName,
  onProfile,
  onLogout,
}: TopBenchProps) {
  const { config } = useTheme();
  const HomeIcon = config.icons.home;
  const RankingIcon = config.icons.ranking;

  return (
    <header className="top-bench">
      <div className="top-bench-inner">
        <div className="top-bench-brand" aria-label="Hydration">
          <span className="top-bench-brand-symbol" aria-hidden="true" />
          <span className="top-bench-brand-copy">
            <strong>hydration</strong>
            <span>um gole de cada vez</span>
          </span>
        </div>

        <nav className="top-bench-nav" aria-label="Navegação principal">
          <button
            type="button"
            className={screen === 'home' ? 'top-bench-tab active' : 'top-bench-tab'}
            aria-current={screen === 'home' ? 'page' : undefined}
            onClick={() => onNavigate('home')}
          >
            <HomeIcon size={17} strokeWidth={config.iconStrokeWidth} />
            <span>Início</span>
          </button>
          <button
            type="button"
            className={screen === 'inventory' ? 'top-bench-tab active' : 'top-bench-tab'}
            aria-current={screen === 'inventory' ? 'page' : undefined}
            onClick={() => onNavigate('inventory')}
          >
            <Package size={17} strokeWidth={config.iconStrokeWidth} />
            <span>Inventário</span>
          </button>
          <button
            type="button"
            className={screen === 'ranking' ? 'top-bench-tab active' : 'top-bench-tab'}
            aria-current={screen === 'ranking' ? 'page' : undefined}
            onClick={() => onNavigate('ranking')}
          >
            <RankingIcon size={17} strokeWidth={config.iconStrokeWidth} />
            <span>Ranking</span>
          </button>
          <button
            type="button"
            className={screen === 'history' ? 'top-bench-tab active' : 'top-bench-tab'}
            aria-current={screen === 'history' ? 'page' : undefined}
            onClick={() => onNavigate('history')}
          >
            <CalendarDays size={17} strokeWidth={config.iconStrokeWidth} />
            <span>Histórico</span>
          </button>
          <button
            type="button"
            className={screen === 'settings' ? 'top-bench-tab active' : 'top-bench-tab'}
            aria-current={screen === 'settings' ? 'page' : undefined}
            onClick={() => onNavigate('settings')}
          >
            <Settings2 size={17} strokeWidth={config.iconStrokeWidth} />
            <span>Configurações</span>
          </button>
        </nav>

        <div className="top-bench-actions">
          <button
            type="button"
            className={screen === 'profile' ? 'top-bench-profile active' : 'top-bench-profile'}
            aria-label={'Abrir perfil de ' + userName}
            aria-current={screen === 'profile' ? 'page' : undefined}
            onClick={onProfile}
          >
            <span className="top-bench-profile-icon"><UserRound size={17} /></span>
            <span className="top-bench-profile-name">{userName}</span>
          </button>
          <button
            type="button"
            className="top-bench-logout"
            aria-label="Sair"
            title="Sair"
            onClick={onLogout}
          >
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </header>
  );
}
