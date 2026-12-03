import { useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronRight, Palette } from 'lucide-react';
import ChangelogPanel from '../components/ChangelogPanel';
import WaterGlass from '../components/WaterGlass';
import { useTheme, type ThemeName } from '../theme/ThemeProvider';
import { THEME_CONFIG, THEME_NAMES } from '../theme/themeConfig';
import { getSystemMessage } from '../lib/systemMessages';

type Props = Record<string, any>;

export default function AuthPage(props: Props) {
  const {
    handleAuth, handleForgotPassword, handleResetPassword,
    authMode, authName, setAuthName, authEmail, setAuthEmail,
    authPassword, setAuthPassword, authError, authNotice,
    isBusy, setAuthMode, setAuthError, setAuthNotice,
    enterDemo,
  } = props;
  const [confirmation, setConfirmation] = useState('');
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [quote] = useState(() => getSystemMessage());
  const [backgroundStars] = useState(() => Array.from({ length: 19 }, (_, index) => ({
    id: index,
    left: 4 + Math.random() * 92,
    top: 3 + Math.random() * 94,
    size: 13 + Math.random() * 19,
    rotation: Math.round(Math.random() * 70 - 35),
    opacity: 0.16 + Math.random() * 0.2,
    glyph: index % 2 === 0 ? '✦' : '✧',
  })));
  const { theme, setTheme } = useTheme();
  const isForgot = authMode === 'forgot';
  const isReset = authMode === 'reset';
  const isRegister = authMode === 'register';

  function changeMode(mode: string) {
    setAuthMode(mode);
    setAuthError('');
    setAuthNotice('');
    setAuthPassword('');
    setConfirmation('');
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    if (isForgot) {
      handleForgotPassword(event);
    } else if (isReset) {
      handleResetPassword(event, authPassword, confirmation);
    } else {
      if (isRegister && authPassword !== confirmation) {
        event.preventDefault();
        setAuthError('As senhas não coincidem.');
        return;
      }
      handleAuth(event);
    }
  }

  const heading = isReset ? 'Nova senha' : isForgot ? 'Recuperar acesso' : isRegister ? 'Criar conta' : 'Entrar';
  const description = isReset
    ? 'Escolha uma nova senha para sua conta.'
    : isForgot
      ? 'Informe o e-mail da sua conta para receber um link de redefinição.'
      : isRegister
        ? 'Crie sua conta para acompanhar sua hidratação e participar do ranking.'
        : 'Entre para continuar de onde parou.';

  return (
    <main className="auth-page">
      <section className="auth-world" aria-label="Hydration Multiplayer Edition">
        <div className="auth-hydra-watermark" aria-hidden="true" />
        <header className="auth-world-heading">
          <span className="auth-world-brand-mark" aria-hidden="true" />
          <h1>HYDRATION <span>MULTIPLAYER EDITION</span></h1>
          <p>{new Date().getHours() >= 18 ? 'Bora tomar uma' : 'Beba Água'}</p>
        </header>
        <div className="auth-world-changelog"><ChangelogPanel /></div>
        <span className="auth-world-signature">HME · EST. 2026</span>
      </section>

      <section className="auth-side">
        <div className="auth-side-stars" aria-hidden="true">
          {backgroundStars.map((star) => (
            <span
              key={star.id}
              className="auth-side-star"
              style={{
                left: `${star.left}%`,
                top: `${star.top}%`,
                fontSize: `${star.size}px`,
                opacity: star.opacity,
                transform: `translate(-50%, -50%) rotate(${star.rotation}deg)`,
              }}
            >
              {star.glyph}
            </span>
          ))}
        </div>
        <button
          type="button"
          className="auth-theme-trigger"
          aria-haspopup="dialog"
          aria-expanded={isThemeModalOpen}
          onClick={() => setIsThemeModalOpen(true)}
        >
          <Palette size={15} />
          <span>Tema: {THEME_CONFIG[theme].selectorLabel}</span>
          <span className="auth-theme-trigger-dot" aria-hidden="true" />
        </button>

        {isThemeModalOpen && (
          <div className="auth-theme-overlay" onClick={() => setIsThemeModalOpen(false)}>
            <section
              className="auth-theme-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="auth-theme-dialog-title"
              onClick={(event) => event.stopPropagation()}
              onKeyDown={(event) => {
                if (event.key === 'Escape') setIsThemeModalOpen(false);
                if (event.key === 'ArrowLeft') setTheme(THEME_NAMES[Math.max(0, THEME_NAMES.indexOf(theme) - 1)]);
                if (event.key === 'ArrowRight') setTheme(THEME_NAMES[Math.min(THEME_NAMES.length - 1, THEME_NAMES.indexOf(theme) + 1)]);
              }}
              tabIndex={-1}
            >
              <h2 id="auth-theme-dialog-title" className="auth-theme-modal-title">Escolha seu tema</h2>
              <div className="auth-theme-coverflow" role="group" aria-label="Carrossel de temas">
                <button
                  type="button"
                  className="auth-theme-arrow auth-theme-arrow--previous"
                  aria-label="Tema anterior"
                  disabled={THEME_NAMES.indexOf(theme) === 0}
                  onClick={() => {
                    const currentIndex = THEME_NAMES.indexOf(theme);
                    setTheme(THEME_NAMES[Math.max(0, currentIndex - 1)]);
                  }}
                >
                  <ArrowLeft size={19} />
                </button>
                <div className="auth-theme-stage">
                  {[-2, -1, 0, 1, 2].map((offset) => {
                    const themeIndex = THEME_NAMES.indexOf(theme) + offset;
                    if (themeIndex < 0 || themeIndex >= THEME_NAMES.length) return null;
                    const themeName = THEME_NAMES[themeIndex];
                    const level = Math.abs(offset) + 1;
                    const scale = level === 1 ? 1 : level === 2 ? 0.86 : 0.72;
                    const xOffset = offset * 110;
                    const yOffset = (level - 1) * 25;
                    const roman = ['I', 'II', 'III', 'IV', 'V'][themeIndex];
                    return (
                      <button
                        key={themeName}
                        type="button"
                        className={`auth-theme-option auth-theme-option--level-${level}${offset === 0 ? ' is-active' : ''}`}
                        data-theme-option={themeName}
                        data-theme={themeName}
                        aria-label={offset === 0 ? `Confirmar tema ${THEME_CONFIG[themeName].selectorLabel}` : offset < 0 ? `Mover para o tema anterior` : `Mover para o próximo tema`}
                        aria-pressed={theme === themeName}
                        style={{
                          transform: `translate(-50%, -50%) translate(${xOffset}px, ${yOffset}px) scale(${scale})`,
                          zIndex: 10 - level,
                        }}
                        onClick={() => {
                          if (offset === 0) {
                            setIsThemeModalOpen(false);
                            return;
                          }
                          const currentIndex = THEME_NAMES.indexOf(theme);
                          const direction = offset < 0 ? -1 : 1;
                          const nextIndex = Math.max(0, Math.min(THEME_NAMES.length - 1, currentIndex + direction));
                          setTheme(THEME_NAMES[nextIndex]);
                        }}
                      >
                        <span className="auth-theme-roman auth-theme-roman--top">{roman}</span>
                        <span className="auth-theme-vessel">
                          <WaterGlass progress={50} consumedMl={50} goalMl={100} themeOverride={themeName} />
                        </span>
                        <span className="auth-theme-option-name">{THEME_CONFIG[themeName].selectorLabel}</span>
                        <span className="auth-theme-roman auth-theme-roman--bottom">{roman}</span>
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  className="auth-theme-arrow auth-theme-arrow--next"
                  aria-label="Próximo tema"
                  disabled={THEME_NAMES.indexOf(theme) === THEME_NAMES.length - 1}
                  onClick={() => {
                    const currentIndex = THEME_NAMES.indexOf(theme);
                    setTheme(THEME_NAMES[Math.min(THEME_NAMES.length - 1, currentIndex + 1)]);
                  }}
                >
                  <ArrowRight size={19} />
                </button>
              </div>
            </section>
          </div>
        )}

        <div className="auth-panel">
          <div className="auth-form-heading">
            {(isReset || isForgot) && <span className="auth-form-kicker">{isReset ? 'SEGURANÇA DA CONTA' : 'RECUPERAÇÃO DE ACESSO'}</span>}
            <h2>{heading}</h2>
            <p>{description}</p>
          </div>

          <form className="auth-form" onSubmit={submit}>
            {!isReset && (
              <label className="field-label">
                E-mail
                <input type="email" value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} placeholder="voce@email.com" autoComplete="email" required />
              </label>
            )}
            {isRegister && (
              <label className="field-label">
                Seu nome
                <input value={authName} onChange={(event) => setAuthName(event.target.value)} placeholder="Como podemos chamar você?" autoComplete="name" maxLength={60} required />
              </label>
            )}
            {!isForgot && (
              <label className="field-label">
                Senha
                <input type="password" value={authPassword} onChange={(event) => setAuthPassword(event.target.value)} placeholder={isReset ? 'Nova senha' : 'Sua senha'} autoComplete={isRegister || isReset ? 'new-password' : 'current-password'} minLength={8} maxLength={128} required />
              </label>
            )}
            {(isRegister || isReset) && (
              <label className="field-label">
                {isReset ? 'Confirmar nova senha' : 'Confirmar senha'}
                <input type="password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} placeholder="Digite a senha novamente" autoComplete="new-password" minLength={8} maxLength={128} required />
              </label>
            )}
            {authError && <p className="form-error" role="alert">{authError}</p>}
            {authNotice && <p className="form-notice" role="status">{authNotice}</p>}
            <button className="button button-primary auth-submit" type="submit" disabled={isBusy}>
              {isBusy ? 'Aguarde...' : isForgot ? 'Enviar link' : isReset ? 'Salvar nova senha' : isRegister ? 'Criar minha conta' : 'Entrar'} <ChevronRight size={18} />
            </button>
          </form>

          {(isForgot || isReset) ? (
            <div className="auth-switch"><button type="button" onClick={() => changeMode('login')}>Voltar para o login</button></div>
          ) : (
            <>
              <div className="auth-switch">
                {isRegister ? 'Já tem uma conta?' : 'Ainda não tem uma conta?'}
                <button type="button" onClick={() => changeMode(isRegister ? 'login' : 'register')}>
                  {isRegister ? 'Fazer login' : 'Criar conta'}
                </button>
              </div>
              {!isRegister && <button type="button" className="auth-recovery-link" onClick={() => changeMode('forgot')}>Esqueci minha senha</button>}
              {!isRegister && <button type="button" className="demo-link" onClick={enterDemo}>Entrar na demonstração <ArrowUpRight size={15} /></button>}
            </>
          )}
          <p className="prototype-note">Contas oficiais sincronizam com o servidor. A demonstração usa dados locais.</p>
        </div>
        <p className="auth-quote">“{quote}”</p>
      </section>
    </main>
  );
}
