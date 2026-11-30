import { ArrowUpRight, ChevronRight, ScrollText } from 'lucide-react';

type Props = Record<string, any>;

export default function AuthPage(props: Props) {
  const {
    BrandMark, handleAuth, authMode, authName, setAuthName, authEmail,
    setAuthEmail, authPassword, setAuthPassword, authWeight, setAuthWeight,
    authError, isBusy, setAuthMode, setAuthError, enterDemo, openChangelog,
  } = props;

  return (
      <div className="auth-page">
        <div className="auth-decoration decoration-one" />
        <div className="auth-decoration decoration-two" />
        <div className="auth-panel">
          <div className="auth-brand"><BrandMark /></div>
          <div className="auth-illustration">
            <div className="auth-sun" />
            <div className="auth-glass">
              <div className="auth-glass-water" />
              <span className="auth-glass-shine" />
            </div>
            <div className="auth-drop drop-a">✦</div>
            <div className="auth-drop drop-b">·</div>
          </div>
          <div className="auth-copy">
            <span className="eyebrow">SEU MOMENTO DE PAUSA</span>
            <h1>Pequenos goles.<br /><span>Grandes cuidados.</span></h1>
            <p>Uma ajudinha leve para lembrar de cuidar de você ao longo do dia.</p>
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
            {authError && <p className="form-error">{authError}</p>}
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
          <button type="button" className="changelog-login-link" onClick={openChangelog}><ScrollText size={14} /> Ver novidades e atualizações</button>
          <p className="prototype-note">Contas oficiais sincronizam com o servidor. A demonstração usa dados locais.</p>
        </div>
      </div>
  );
}
