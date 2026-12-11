import { Palette, ScrollText, Target } from 'lucide-react';
import { useTheme } from '../theme/ThemeProvider';
import { THEME_CONFIG } from '../theme/themeConfig';
import ThemePicker from '../components/ThemePicker';

interface SettingsPageProps {
  openGoalModal: () => void;
  openChangelog: () => void;
}

export default function SettingsPage({ openGoalModal, openChangelog }: SettingsPageProps) {
  const { theme } = useTheme();

  return (
    <section className="settings-page">
      <div className="page-heading">
        <div>
          <h1>Configurações</h1>
          <p>Personalize a aparência e os objetivos do Hydration.</p>
        </div>
      </div>

      <div className="settings-grid">
        <article className="settings-card">
          <div className="settings-card-icon"><Palette size={20} /></div>
          <div className="settings-card-copy">
            <span className="eyebrow">APARÊNCIA</span>
            <h2>Tema do aplicativo</h2>
            <p>Altere a identidade visual. A interface inteira acompanha o tema selecionado.</p>
            <span className="settings-current-theme">
              Tema atual: <strong>{THEME_CONFIG[theme].selectorLabel}</strong>
            </span>
          </div>
          <ThemePicker triggerClassName="settings-theme-trigger" title="Escolha seu tema" />
        </article>

        <article className="settings-card">
          <div className="settings-card-icon"><Target size={20} /></div>
          <div className="settings-card-copy">
            <span className="eyebrow">HIDRATAÇÃO</span>
            <h2>Meta diária</h2>
            <p>Ajuste o volume que você deseja alcançar por dia. Seu progresso será atualizado automaticamente.</p>
          </div>
          <button type="button" className="button button-soft" onClick={openGoalModal}>Ajustar meta</button>
        </article>

        <article className="settings-card">
          <div className="settings-card-icon"><ScrollText size={20} /></div>
          <div className="settings-card-copy">
            <span className="eyebrow">PROJETO</span>
            <h2>Novidades</h2>
            <p>Consulte as atualizações e funcionalidades que estão sendo preparadas.</p>
          </div>
          <button type="button" className="button button-soft" onClick={openChangelog}>Ver novidades</button>
        </article>
      </div>
    </section>
  );
}
