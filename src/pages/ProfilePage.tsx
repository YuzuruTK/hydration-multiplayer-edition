import { Check } from 'lucide-react';
import ActivityLogRow from '../components/ActivityLogRow';
import EmptyState from '../components/EmptyState';
import HourlyWaterChart from '../components/HourlyWaterChart';
import GoalInput from '../components/GoalInput';
import HistoryPage from './HistoryPage';
import ProfileSummary from './profile/ProfileSummary';
import type { ProfilePageProps } from './types';

export default function ProfilePage({
  user, getInitials, isDemoMode, saveProfile, profileName, setProfileName,
  profileWeight, setProfileWeight, profileHeight, setProfileHeight, profileGoal,
  setProfileGoal, profileSaved, resetProfile, profileSaving, calculateProfileGoal,
  todayLogs, ActivityIcon, HomeIcon, formatMl, themeConfig, openEditLog, deleteLog,
  historyPageProps,
}: ProfilePageProps) {
  return (
    <section className="profile-page">
      <div className="page-heading">
        <div><h1>Meu perfil</h1><p>Suas informações, consumo e evolução na hidratação.</p></div>
      </div>
      <ProfileSummary user={user} isDemoMode={isDemoMode} getInitials={getInitials} />
      <form className="profile-form" onSubmit={saveProfile}>
        <section className="profile-card">
          <div className="section-heading"><h2>Informações pessoais</h2><span className="section-side-note">Seus dados básicos</span></div>
          <div className="profile-fields">
            <label className="field-label profile-field-wide">Nome de exibição<input value={profileName} onChange={event => setProfileName(event.target.value)} maxLength={60} autoComplete="name" required /></label>
            <label className="field-label profile-field-wide">E-mail<input value={user.email} readOnly aria-readonly="true" /><span className="field-hint">O e-mail da conta não pode ser alterado nesta versão.</span></label>
            <label className="field-label">Peso (kg)<input type="number" min="30" max="250" step="1" value={profileWeight} onChange={event => setProfileWeight(event.target.value)} required /></label>
            <label className="field-label">Altura (cm)<input type="number" min="100" max="250" step="1" value={profileHeight} onChange={event => setProfileHeight(event.target.value)} required /></label>
          </div>
        </section>
        <section className="profile-card">
          <div className="section-heading"><h2>Meta de hidratação</h2><span className="section-side-note">Personalize seu objetivo diário</span></div>
          <div className="profile-goal-field"><GoalInput label="Meta diária (ml)" value={profileGoal} onChange={setProfileGoal} onCalculate={calculateProfileGoal} helperText="A meta é pessoal e pode ser ajustada quando quiser." /></div>
        </section>
        {profileSaved && <p className="profile-success" role="status"><Check size={15} /> Perfil atualizado com sucesso.</p>}
        <div className="profile-actions">
          <button type="button" className="button button-outline" onClick={resetProfile}>Descartar alterações</button>
          <button type="submit" className="button button-primary" disabled={profileSaving}><Check size={16} /> {profileSaving ? 'Salvando...' : 'Salvar perfil'}</button>
        </div>
      </form>

      <section className="profile-activity-section">
        <div className="page-heading"><div><h2>Consumo de hoje</h2><p>Veja como seus registros se distribuíram ao longo do dia.</p></div></div>
        <section className="content-section">
          <div className="section-heading"><div><h2>Consumo por hora</h2><span className="section-side-note">ml registrados hoje</span></div></div>
          <HourlyWaterChart logs={todayLogs} />
        </section>
        <section className="content-section activity-section">
          <div className="section-heading activity-heading"><h2>Registros de hoje</h2><span className="activity-count">{todayLogs.length}</span></div>
          {todayLogs.length === 0 ? (
            <EmptyState icon={HomeIcon} strokeWidth={themeConfig.iconStrokeWidth} title="Seu primeiro gole está esperando!" description="Quando você registrar água, ele vai aparecer aqui." />
          ) : (
            <div className="activity-list">
              {todayLogs.map(log => <ActivityLogRow key={log.id} log={log} icon={ActivityIcon} strokeWidth={themeConfig.iconStrokeWidth} formatMl={formatMl} onEdit={() => openEditLog(log)} onDelete={() => deleteLog(log.id)} />)}
            </div>
          )}
        </section>
      </section>

      <section className="profile-history-section">
        <div className="page-heading"><div><h2>Histórico de hidratação</h2><p>Acompanhe seus registros e sua evolução ao longo dos dias.</p></div></div>
        <HistoryPage {...historyPageProps} />
      </section>
    </section>
  );
}
