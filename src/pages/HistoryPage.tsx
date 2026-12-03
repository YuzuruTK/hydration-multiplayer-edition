import { CalendarDays, RefreshCw } from 'lucide-react';
import DailyWaterChart from '../components/DailyWaterChart';
import ActivityLogRow from '../components/ActivityLogRow';
import EmptyState from '../components/EmptyState';
import PeriodSelector from '../components/PeriodSelector';
import type { HistoryDay } from '../lib/api';
import type { WaterLog } from '../types';

type Props = Record<string, any>;

export default function HistoryPage(props: Props) {
  const {
    setHistoryRefreshVersion, historyLoading, historyDayCount, setHistoryDayCount,
    historyData, formatHistoryDate, historyError, themeConfig, formatMl,
    getDateKey, ActivityIcon, HISTORY_TIME_ZONE, historyLastRefresh,
  } = props;
  return (
            <section className="history-page">
              <div className="page-heading">
                <div>
                  <h1>Histórico</h1>
                  <p>Acompanhe seus registros e sua evolução ao longo dos dias.</p>
                </div>
                <button
                  type="button"
                  className="button button-soft"
                  onClick={() => setHistoryRefreshVersion((current: number) => current + 1)}
                  disabled={historyLoading}
                >
                  <RefreshCw size={16} className={historyLoading ? 'spin' : ''} /> Atualizar
                </button>
              </div>

              <div className="history-toolbar">
                <PeriodSelector
                  ariaLabel="Intervalo do histórico"
                  value={historyDayCount}
                  onChange={setHistoryDayCount}
                  options={[{ value: 7, label: '7 dias' }, { value: 30, label: '30 dias' }, { value: 90, label: '90 dias' }] as const}
                />
                <span className="ranking-period-note"><CalendarDays size={14} /> {historyData ? formatHistoryDate(historyData.from, { day: '2-digit', month: 'short' }) + ' — ' + formatHistoryDate(historyData.to, { day: '2-digit', month: 'short', year: 'numeric' }) : 'Últimos dias'}</span>
              </div>

              {historyLoading ? (
                <EmptyState title="Carregando histórico..." description="Buscando seus registros e estatísticas." />
              ) : historyError ? (
                <EmptyState
                  icon={CalendarDays}
                  strokeWidth={themeConfig.iconStrokeWidth}
                  title="Não foi possível carregar o histórico"
                  description={historyError}
                  role="alert"
                />
              ) : historyData ? (
                <>
                  <div className="history-stat-grid">
                    <article className="history-stat-card">
                      <span>Total no período</span>
                      <strong>{formatMl(historyData.totalMl)}</strong>
                      <small>{historyData.days.reduce((sum: number, day: HistoryDay) => sum + day.logsCount, 0)} registros</small>
                    </article>
                    <article className="history-stat-card">
                      <span>Média diária</span>
                      <strong>{formatMl(historyData.averageDailyMl)}</strong>
                      <small>Inclui dias sem registro</small>
                    </article>
                    <article className="history-stat-card">
                      <span>Metas alcançadas</span>
                      <strong>{historyData.goalReachedDays}<small> / {historyData.days.length} dias</small></strong>
                      <small>Considerando a meta atual</small>
                    </article>
                    <article className="history-stat-card">
                      <span>Melhor dia</span>
                      <strong>{historyData.bestDay ? formatMl(historyData.bestDay.totalMl) : '—'}</strong>
                      <small>{historyData.bestDay ? formatHistoryDate(historyData.bestDay.date, { day: '2-digit', month: 'short' }) : 'Sem consumos no período'}</small>
                    </article>
                  </div>

                  <section className="content-section">
                    <div className="section-heading">
                      <h2>Consumo por dia</h2>
                      <span className="section-side-note">Cada barra representa um dia</span>
                    </div>
                    <DailyWaterChart days={historyData.days} />
                    <p className="history-disclaimer">O cálculo de metas passadas usa sua meta diária atual, pois alterações anteriores não são armazenadas por dia.</p>
                  </section>

                  <section className="content-section history-records-section">
                    <div className="section-heading">
                      <h2>Registros do período</h2>
                      <span className="section-side-note">{historyData.logs.length} registros</span>
                    </div>
                    {historyData.logs.length === 0 ? (
                      <EmptyState
                        icon={CalendarDays}
                        strokeWidth={themeConfig.iconStrokeWidth}
                        title="Nenhum consumo nesse período"
                        description="Quando você registrar água, seus consumos aparecerão aqui."
                      />
                    ) : (
                      <div className="history-day-list">
                        {[...historyData.days].reverse().filter((day: HistoryDay) => day.logsCount > 0).map((day: HistoryDay) => {
                          const dayLogs = historyData.logs
                            .filter((log: WaterLog) => getDateKey(new Date(log.consumedAt)) === day.date)
                            .sort((a: WaterLog, b: WaterLog) => new Date(b.consumedAt).getTime() - new Date(a.consumedAt).getTime());
                          return (
                            <section className="history-day-group" key={day.date}>
                              <div className="history-day-heading">
                                <strong>{formatHistoryDate(day.date)}</strong>
                                <span>{formatMl(day.totalMl)} · {day.logsCount} registros</span>
                              </div>
                              <div className="activity-list">
                                {dayLogs.map((log: WaterLog) => (
                                  <ActivityLogRow
                                    key={log.id}
                                    log={log}
                                    icon={ActivityIcon}
                                    strokeWidth={themeConfig.iconStrokeWidth}
                                    formatMl={formatMl}
                                    timeZone={HISTORY_TIME_ZONE}
                                  />
                                ))}
                              </div>
                            </section>
                          );
                        })}
                      </div>
                    )}
                  </section>
                </>
              ) : null}
              {historyLastRefresh && <span className="refresh-label">Atualizado às {new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(historyLastRefresh)}</span>}
            </section>

  );
}
