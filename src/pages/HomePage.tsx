import { Check, Clock3, Plus, Pencil, ScrollText, Trash2 } from 'lucide-react';
import WaterGlass from '../components/WaterGlass';
import HourlyWaterChart from '../components/HourlyWaterChart';
import type { ContainerKind, WaterContainer, WaterLog } from '../types';
import { useTheme } from '../theme/ThemeProvider';

type Props = Record<string, any>;

function ContainerIcon({ kind }: { kind: ContainerKind }) {
  const { config } = useTheme();
  const Icon = kind === 'bottle'
    ? config.icons.containerBottle
    : kind === 'cup'
      ? config.icons.containerCup
      : config.icons.containerGlass;
  return <Icon size={21} strokeWidth={config.iconStrokeWidth} />;
}

export default function HomePage(props: Props) {
  const {
    getGreeting, greetingName, openGoalModal, openChangelog, Settings2, formatMl, totalToday, goal,
    progress, remaining, themeConfig, ActivityIcon, todayLogs, state, addWater,
    openEditContainer, removeContainer, openNewContainer, HomeIcon, openEditLog,
    deleteLog,
  } = props;
  return (
            <>
              <div className="page-heading">
                <div>
                  <h1>{getGreeting()}, {greetingName}</h1>
                </div>
                <div className="page-heading-actions">
                  <button type="button" className="button button-soft" onClick={openChangelog}><ScrollText size={16} /> Novidades</button>
                  <button type="button" className="button button-soft" onClick={openGoalModal}><Settings2 size={17} /> Meta diária</button>
                </div>
              </div>

              <section className="hero-grid">
                <div className="hydration-card">
                  <div className="hydration-card-copy">
                    <span className="card-kicker"><span className="kicker-dot" /> HOJE</span>
                    <div className="consumed-amount">{formatMl(totalToday)}</div>
                    <div className="goal-caption">de {formatMl(goal)} da sua meta diária</div>
                    <div className="progress-track"><div className="progress-fill" style={{ width: Math.min(progress, 100) + '%' }} /></div>
                    <div className="progress-foot"><strong>{Math.round(progress)}% concluído</strong><span>{remaining > 0 ? formatMl(remaining) + ' restantes' : 'Meta alcançada!'}</span></div>
                    {totalToday >= goal && <div className="goal-reached"><Check size={15} /> Você chegou à sua meta de hoje!</div>}
                  </div>
                  <div className="hydration-visual">
                    <div className="visual-orbit orbit-one" />
                    <div className="visual-orbit orbit-two" />
                    <div className="visual-sparkle sparkle-a">✦</div>
                    <div className="visual-sparkle sparkle-b">✧</div>
                    <WaterGlass progress={progress} consumedMl={totalToday} goalMl={goal} />
                    <div className="glass-label"><ActivityIcon size={14} strokeWidth={themeConfig.iconStrokeWidth} /> cada gole conta</div>
                  </div>
                </div>


              </section>

              <section className="content-section hourly-chart-section">
                <div className="section-heading"><h2>Consumo por hora</h2><span className="section-side-note">ml registrados hoje</span></div>
                <HourlyWaterChart logs={todayLogs} />
              </section>

              <section className="content-section">
                <div className="section-heading">
                  <h2>Registrar água</h2>
                </div>
                <div className="container-grid">
                  {state.containers.map((container: WaterContainer) => (
                    <div className="container-card" key={container.id}>
                      <button type="button" className="container-add" onClick={() => addWater(container)} aria-label={'Adicionar ' + formatMl(container.amountMl) + ' com ' + container.name}>
                        <div className={'container-illustration ' + container.kind}><ContainerIcon kind={container.kind} /></div>
                        <strong>{container.name}</strong>
                        <span>{formatMl(container.amountMl)}</span>
                        <span className="add-hint"><Plus size={15} /> Adicionar</span>
                      </button>
                      <div className="container-actions">
                        <button type="button" aria-label={'Editar ' + container.name} onClick={() => openEditContainer(container)}><Pencil size={13} /></button>
                        <button type="button" aria-label={'Excluir ' + container.name} onClick={() => removeContainer(container.id)}><Trash2 size={13} /></button>
                      </div>
                    </div>
                  ))}
                  <button type="button" className="container-card add-container-card" onClick={openNewContainer}>
                    <span className="add-container-icon"><Plus size={22} /></span><strong>Novo recipiente</strong><span>Personalize do seu jeito</span>
                  </button>
                </div>
              </section>

              <section className="content-section activity-section">
                <div className="section-heading activity-heading">
                  <h2>Registros de hoje</h2>
                  <span className="activity-count">{todayLogs.length}</span>
                </div>
                {todayLogs.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon"><HomeIcon size={24} strokeWidth={themeConfig.iconStrokeWidth} /></div>
                    <div><strong>Seu primeiro gole está esperando!</strong><p>Quando você registrar água, ela vai aparecer aqui.</p></div>
                  </div>
                ) : (
                  <div className="activity-list">
                    {todayLogs.map((log: WaterLog) => (
                      <div className="activity-row" key={log.id}>
                        <div className="activity-icon"><ActivityIcon size={18} strokeWidth={themeConfig.iconStrokeWidth} /></div>
                        <div className="activity-copy"><strong>{log.containerName}</strong><span><Clock3 size={13} /> {new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date(log.consumedAt))}</span></div>
                        <strong className="activity-amount">+{formatMl(log.amountMl)}</strong>
                        <button type="button" className="activity-edit" aria-label={'Editar horário de ' + log.containerName} onClick={() => openEditLog(log)}><Pencil size={15} /></button>
                        <button type="button" className="activity-delete" aria-label="Remover registro" onClick={() => deleteLog(log.id)}><Trash2 size={15} /></button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
  );
}
