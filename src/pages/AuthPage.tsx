import { useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowUpRight, ChevronRight, ScrollText } from 'lucide-react';

type Props = Record<string, any>;

export default function AuthPage(props: Props) {
  const {
    BrandMark, handleAuth, handleForgotPassword, handleResetPassword,
    authMode, authName, setAuthName, authEmail, setAuthEmail,
    authPassword, setAuthPassword, authWeight, setAuthWeight,
    authError, authNotice, isBusy, setAuthMode, setAuthError,
    setAuthNotice, enterDemo, openChangelog,
  } = props;
  const [confirmation, setConfirmation] = useState('');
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
          <span className="eyebrow">{isReset ? 'SEGURANÇA DA CONTA' : isForgot ? 'RECUPERAÇÃO DE ACESSO' : 'SEU MOMENTO DE PAUSA'}</span>
          <h1>{isReset ? 'Nova senha' : isForgot ? 'Esqueceu a senha?' : <>Pequenos goles.<br /><span>Grandes cuidados.</span></>}</h1>
          <p>{isReset ? 'Escolha uma nova senha para sua conta.' : isForgot ? 'Informe o e-mail da sua conta para receber um link de redefinição.' : 'Uma ajudinha leve para lembrar de cuidar de você ao longo do dia.'}</p>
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
              <input value={authName} onChange={(event) => setAuthName(event.target.value)} placeholder="Como podemos chamar você?" autoComplete="name" required />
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
          {isRegister && (
            <label className="field-label">
              Peso aproximado (kg)
              <input type="number" min="30" max="250" value={authWeight} onChange={(event) => setAuthWeight(event.target.value)} required />
              <span className="field-hint">Usaremos apenas para sugerir uma meta inicial.</span>
            </label>
          )}
          {authError && <p className="form-error" role="alert">{authError}</p>}
          {authNotice && <p className="form-notice" role="status">{authNotice}</p>}
          <button className="button button-primary auth-submit" type="submit" disabled={isBusy}>
            {isBusy ? 'Aguarde...' : isForgot ? 'Enviar link' : isReset ? 'Salvar nova senha' : isRegister ? 'Criar minha conta' : 'Entrar'} <ChevronRight size={18} />
          </button>
        </form>
        {(isForgot || isReset) ? (
          <div className="auth-switch">
            <button type="button" onClick={() => changeMode('login')}>Voltar para o login</button>
          </div>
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
        <button type="button" className="changelog-login-link" onClick={openChangelog}><ScrollText size={14} /> Ver novidades e atualizações</button>
        <p className="prototype-note">Contas oficiais sincronizam com o servidor. A demonstração usa dados locais.</p>
      </div>
    </div>
  );
}
