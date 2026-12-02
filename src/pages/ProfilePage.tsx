import { Check } from 'lucide-react';

type Props = Record<string, any>;

export default function ProfilePage(props: Props) {
  const {
    getInitials, state, isDemoMode, saveProfile, profileName, setProfileName,
    profileWeight, setProfileWeight, profileHeight, setProfileHeight, profileGoal,
    setProfileGoal, profileSaved, openProfile, profileSaving, calculateProfileGoal,
  } = props;
  return (
            <section className="profile-page">
              <div className="page-heading">
                <div>
                  <h1>Meu perfil</h1>
                  <p>Gerencie suas informações pessoais e sua meta de hidratação.</p>
                </div>
              </div>

              <div className="profile-summary">
                <div className="profile-avatar">{getInitials(state.user.name)}</div>
                <div className="profile-summary-copy">
                  <strong>{state.user.name}</strong>
                  <span>{state.user.email}</span>
                  <small>Conta {isDemoMode ? 'de demonstração' : 'oficial'}</small>
                </div>
              </div>

              <form className="profile-form" onSubmit={saveProfile}>
                <section className="profile-card">
                  <div className="section-heading">
                    <h2>Informações pessoais</h2>
                    <span className="section-side-note">Seus dados básicos</span>
                  </div>
                  <div className="profile-fields">
                    <label className="field-label profile-field-wide">
                      Nome de exibição
                      <input value={profileName} onChange={(event) => setProfileName(event.target.value)} maxLength={60} autoComplete="name" required />
                    </label>
                    <label className="field-label profile-field-wide">
                      E-mail
                      <input value={state.user.email} readOnly aria-readonly="true" />
                      <span className="field-hint">O e-mail da conta não pode ser alterado nesta versão.</span>
                    </label>
                    <label className="field-label">
                      Peso (kg)
                      <input type="number" min="30" max="250" step="1" value={profileWeight} onChange={(event) => setProfileWeight(event.target.value)} required />
                    </label>
                    <label className="field-label">
                      Altura (cm)
                      <input type="number" min="100" max="250" step="1" value={profileHeight} onChange={(event) => setProfileHeight(event.target.value)} required />
                    </label>
                  </div>
                </section>

                <section className="profile-card">
                  <div className="section-heading">
                    <h2>Meta de hidratação</h2>
                    <span className="section-side-note">Personalize seu objetivo diário</span>
                  </div>
                  <div className="profile-goal-field">
                    <label className="field-label">
                      Meta diária (ml)
                      <span className="goal-input-row"><input type="number" min="100" max="10000" step="50" value={profileGoal} onChange={(event) => setProfileGoal(event.target.value)} required /><button type="button" className="button button-outline goal-calculate-button" onClick={calculateProfileGoal}>Calcular ideal</button></span>
                    </label>
                    <p className="field-hint">A meta é pessoal e pode ser ajustada quando quiser.</p>
                  </div>
                </section>

                {profileSaved && <p className="profile-success" role="status"><Check size={15} /> Perfil atualizado com sucesso.</p>}
                <div className="profile-actions">
                  <button type="button" className="button button-outline" onClick={openProfile}>Descartar alterações</button>
                  <button type="submit" className="button button-primary" disabled={profileSaving}>
                    <Check size={16} /> {profileSaving ? 'Salvando...' : 'Salvar perfil'}
                  </button>
                </div>
              </form>
            </section>

  );
}
