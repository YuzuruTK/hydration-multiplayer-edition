import { CalendarDays, Clock3, RefreshCw } from 'lucide-react';
import DailyWaterChart from '../components/DailyWaterChart';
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
                <div className="period-tabs" role="group" aria-label="Intervalo do histórico">
                  <button type="button" className={historyDayCount === 7 ? 'period-tab active' : 'period-tab'} aria-pressed={historyDayCount === 7} onClick={() => setHistoryDayCount(7)}>7 dias</button>
                  <button type="button" className={historyDayCount === 30 ? 'period-tab active' : 'period-tab'} aria-pressed={historyDayCount === 30} onClick={() => setHistoryDayCount(30)}>30 dias</button>
                  <button type="button" className={historyDayCount === 90 ? 'period-tab active' : 'period-tab'} aria-pressed={historyDayCount === 90} onClick={() => setHistoryDayCount(90)}>90 dias</button>
                </div>
                <span className="ranking-period-note"><CalendarDays size={14} /> {historyData ? formatHistoryDate(historyData.from, { day: '2-digit', month: 'short' }) + ' — ' + formatHistoryDate(historyData.to, { day: '2-digit', month: 'short', year: 'numeric' }) : 'Últimos dias'}</span>
              </div>

              {historyLoading ? (
                <div className="empty-state"><div><strong>Carregando histórico...</strong><p>Buscando seus registros e estatísticas.</p></div></div>
              ) : historyError ? (
                <div className="empty-state" role="alert">
                  <div className="empty-icon"><CalendarDays size={24} strokeWidth={themeConfig.iconStrokeWidth} /></div>
                  <div><strong>Não foi possível carregar o histórico</strong><p>{historyError}</p></div>
                </div>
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
                      <div className="empty-state">
                        <div className="empty-icon"><CalendarDays size={24} strokeWidth={themeConfig.iconStrokeWidth} /></div>
                        <div><strong>Nenhum consumo nesse período</strong><p>Quando você registrar água, seus consumos aparecerão aqui.</p></div>
                      </div>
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
                                  <div className="activity-row" key={log.id}>
                                    <div className="activity-icon"><ActivityIcon size={18} strokeWidth={themeConfig.iconStrokeWidth} /></div>
                                    <div className="activity-copy">
                                      <strong>{log.containerName}</strong>
                                      <span><Clock3 size={13} /> {new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: HISTORY_TIME_ZONE }).format(new Date(log.consumedAt))}</span>
                                    </div>
                                    <strong className="activity-amount">+{formatMl(log.amountMl)}</strong>
                                  </div>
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
