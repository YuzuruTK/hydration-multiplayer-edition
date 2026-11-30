import { ArrowUpRight, CalendarDays, RefreshCw, Sparkles, UserRound } from 'lucide-react';
import type { RankingEntry } from '../lib/api';

type Props = Record<string, any>;

export default function RankingPage(props: Props) {
  const {
    refreshRanking, isDemoMode, refreshing, rankingLoading, rankingPeriod,
    setRankingPeriod, today, shortDateFormatter, currentUserOutsideTop100,
    displayedRanking, rankingEntries, rankingError, RankingIcon, themeConfig, getInitials,
    formatMl, lastRefresh,
  } = props;
  return (
            <section className="ranking-page">
              <div className="page-heading">
                <div><h1>Ranking</h1></div>
                <button type="button" className="button button-soft" onClick={refreshRanking} disabled={isDemoMode ? refreshing : rankingLoading}><RefreshCw size={16} className={(isDemoMode ? refreshing : rankingLoading) ? 'spin' : ''} /> Atualizar</button>
              </div>
              <div className="ranking-toolbar">
                <div className="period-tabs" role="tablist" aria-label="Período do ranking">
                  <button type="button" role="tab" aria-selected={rankingPeriod === 'day'} className={rankingPeriod === 'day' ? 'period-tab active' : 'period-tab'} onClick={() => setRankingPeriod('day')}>Hoje</button>
                  <button type="button" role="tab" aria-selected={rankingPeriod === 'week'} className={rankingPeriod === 'week' ? 'period-tab active' : 'period-tab'} onClick={() => setRankingPeriod('week')}>Esta semana</button>
                  <button type="button" role="tab" aria-selected={rankingPeriod === 'month'} className={rankingPeriod === 'month' ? 'period-tab active' : 'period-tab'} onClick={() => setRankingPeriod('month')}>Este mês</button>
                </div>
                <span className="ranking-period-note"><CalendarDays size={14} /> {rankingPeriod === 'day' ? shortDateFormatter.format(today) : rankingPeriod === 'week' ? 'Segunda a domingo' : 'Mês atual'}</span>
              </div>

              <div className="ranking-table-card">
                <div className="ranking-table-heading"><h2>Classificação</h2><span className="people-count"><UserRound size={15} /> {isDemoMode ? displayedRanking.length + ' pessoas' : currentUserOutsideTop100 ? 'Top 100 + você' : rankingEntries.length === 100 ? 'Top 100' : rankingEntries.length + ' pessoas'}</span></div>
                <div className="ranking-table">
                  {!isDemoMode && rankingLoading ? (
                    <div className="empty-state"><div><strong>Carregando ranking...</strong><p>Buscando os resultados mais recentes.</p></div></div>
                  ) : !isDemoMode && rankingError ? (
                    <div className="empty-state" role="alert">
                      <div className="empty-icon"><RankingIcon size={24} strokeWidth={themeConfig.iconStrokeWidth} /></div>
                      <div><strong>Não foi possível carregar o ranking</strong><p>{rankingError}</p></div>
                    </div>
                  ) : displayedRanking.length > 0 ? displayedRanking.map((entry: RankingEntry) => (
                    <div className={entry.isYou ? 'ranking-row is-you' : 'ranking-row'} key={entry.id}>
                      <span className={'rank-position ' + (entry.position <= 3 ? 'top-rank' : '')}>{String(entry.position).padStart(2, '0')}</span>
                      <div className="rank-avatar">{getInitials(entry.name)}</div>
                      <div className="rank-user"><strong>{entry.name}</strong>{entry.isYou && <span>Essa é sua posição</span>}</div>
                      <strong className="rank-volume">{formatMl(entry.totalMl)}</strong>
                      {entry.isYou ? <span className="you-badge">VOCÊ</span> : <span className="rank-trend"><ArrowUpRight size={14} /></span>}
                    </div>
                  )) : (
                    <div className="empty-state">
                      <div className="empty-icon"><RankingIcon size={24} strokeWidth={themeConfig.iconStrokeWidth} /></div>
                      <div><strong>{isDemoMode ? 'Ranking demonstrativo vazio' : 'Ainda não há participantes no ranking'}</strong><p>{isDemoMode ? 'Os participantes de demonstração aparecerão aqui.' : 'Os resultados aparecerão conforme os usuários registrarem seus consumos.'}</p></div>
                    </div>
                  )}
                </div>
              </div>
              <p className="ranking-footnote"><Sparkles size={14} /> {isDemoMode ? 'Modo demonstração: participantes e totais ilustrativos.' : 'Ranking atualizado a partir dos consumos registrados.'}</p>
              {lastRefresh && <span className="refresh-label">Atualizado às {new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(lastRefresh)}</span>}
            </section>

  );
}
