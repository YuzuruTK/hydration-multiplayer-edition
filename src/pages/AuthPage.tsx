import { ArrowUpRight, ChevronRight, ScrollText } from 'lucide-react';
import { useState } from 'react';
import ChangelogPanel from '../components/ChangelogPanel';

const LOGIN_QUOTES = [
  'Às vezes até mesmo água pode ter um gosto bom quando se está com sede.',
  'Até os maiores aventureiros precisam recuperar suas energias.',
  'A jornada é longa. Um gole de cada vez.',
  'Dizem que até dragões precisam se hidratar.',
  'Nem toda poção lendária precisa brilhar.',
  'A próxima fase pode esperar alguns segundos. Sua água, não.',
];

type Props = Record<string, any>;

export default function AuthPage(props: Props) {
  const {
    handleAuth, authMode, authName, setAuthName, authEmail,
    setAuthEmail, authPassword, setAuthPassword, authWeight, setAuthWeight,
    authError, isBusy, setAuthMode, setAuthError, enterDemo, openChangelog,
  } = props;
  const [quote] = useState(() => LOGIN_QUOTES[Math.floor(Math.random() * LOGIN_QUOTES.length)]);

  return (
    <main className="auth-page">
      <section className="auth-world" aria-label="Hydration Multiplayer Edition">
        <div className="auth-hydra-watermark" aria-hidden="true" />
        <header className="auth-world-heading">
          <span className="auth-world-brand-mark" aria-hidden="true" />
          <span className="auth-world-kicker">MULTIPLAYER EXPERIENCE</span>
          <h1>HYDRATION <span>MULTIPLAYER EDITION</span></h1>
          <p>Entre na disputa. Evolua no seu ritmo.</p>
        </header>
        <div className="auth-world-changelog">
          <ChangelogPanel />
        </div>
        <button type="button" className="auth-world-changelog-link" onClick={openChangelog}>
          <ScrollText size={14} /> Ver novidades em detalhes
        </button>
        <span className="auth-world-signature">HME · EST. 2026</span>
      </section>

      <section className="auth-side">
        <div className="auth-panel">
          <div className="auth-form-heading">
            <span className="auth-form-kicker">BEM-VINDO DE VOLTA</span>
            <h2>{authMode === 'register' ? 'Criar conta' : 'Entrar no jogo'}</h2>
            <p>A sua próxima conquista começa aqui.</p>
          </div>
          <form className="auth-form" onSubmit={handleAuth}>
            {authMode === 'register' && (
              <label className="field-label">
                Seu nome
                <input value={authName} onChange={(event) => setAuthName(event.target.value)} placeholder="Como podemos chamar você?" autoComplete="name" />
              </label>
            )}
            <label className="field-label">
              E-mail
              <input type="email" value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} placeholder="voce@email.com" autoComplete="email" />
            </label>
            <label className="field-label">
              Senha
              <input type="password" value={authPassword} onChange={(event) => setAuthPassword(event.target.value)} placeholder="Sua senha" autoComplete={authMode === 'register' ? 'new-password' : 'current-password'} />
            </label>
            {authMode === 'register' && (
              <label className="field-label">
                Peso aproximado (kg)
                <input type="number" min="30" max="250" value={authWeight} onChange={(event) => setAuthWeight(event.target.value)} />
                <span className="field-hint">Usaremos apenas para sugerir uma meta inicial.</span>
              </label>
            )}
            {authError && <p className="form-error" role="alert">{authError}</p>}
            <button className="button button-primary auth-submit" type="submit" disabled={isBusy}>
              {isBusy ? 'Conectando...' : authMode === 'register' ? 'Criar minha conta' : 'Entrar'} <ChevronRight size={18} />
            </button>
          </form>
          <div className="auth-switch">
            {authMode === 'login' ? 'Ainda não tem uma conta?' : 'Já tem uma conta?'}
            <button type="button" onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setAuthError(''); }}>
              {authMode === 'login' ? 'Criar conta' : 'Fazer login'}
            </button>
          </div>
          <button type="button" className="demo-link" onClick={enterDemo}>Entrar na demonstração <ArrowUpRight size={15} /></button>
          <p className="prototype-note">Contas oficiais sincronizam com o servidor. A demonstração usa dados locais.</p>
        </div>
        <p className="auth-quote">“{quote}”</p>
      </section>
    </main>
  );
}
