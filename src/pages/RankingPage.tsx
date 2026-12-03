import { ArrowUpRight, CalendarDays, RefreshCw, Sparkles, UserRound } from 'lucide-react';
import type { RankingEntry } from '../lib/api';
import EmptyState from '../components/EmptyState';
import PeriodSelector from '../components/PeriodSelector';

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
                <PeriodSelector
                  ariaLabel="Período do ranking"
                  role="tablist"
                  value={rankingPeriod}
                  onChange={setRankingPeriod}
                  options={[{ value: 'day', label: 'Hoje' }, { value: 'week', label: 'Esta semana' }, { value: 'month', label: 'Este mês' }] as const}
                />
                <span className="ranking-period-note"><CalendarDays size={14} /> {rankingPeriod === 'day' ? shortDateFormatter.format(today) : rankingPeriod === 'week' ? 'Segunda a domingo' : 'Mês atual'}</span>
              </div>

              <div className="ranking-table-card">
                <div className="ranking-table-heading"><h2>Classificação</h2><span className="people-count"><UserRound size={15} /> {isDemoMode ? displayedRanking.length + ' pessoas' : currentUserOutsideTop100 ? 'Top 100 + você' : rankingEntries.length === 100 ? 'Top 100' : rankingEntries.length + ' pessoas'}</span></div>
                <div className="ranking-table">
                  {!isDemoMode && rankingLoading ? (
                    <EmptyState title="Carregando ranking..." description="Buscando os resultados mais recentes." />
                  ) : !isDemoMode && rankingError ? (
                    <EmptyState
                      icon={RankingIcon}
                      strokeWidth={themeConfig.iconStrokeWidth}
                      title="Não foi possível carregar o ranking"
                      description={rankingError}
                      role="alert"
                    />
                  ) : displayedRanking.length > 0 ? displayedRanking.map((entry: RankingEntry) => (
                    <div className={entry.isYou ? 'ranking-row is-you' : 'ranking-row'} key={entry.id}>
                      <span className={'rank-position ' + (entry.position <= 3 ? 'top-rank' : '')}>{String(entry.position).padStart(2, '0')}</span>
                      <div className="rank-avatar">{getInitials(entry.name)}</div>
                      <div className="rank-user"><strong>{entry.name}</strong>{entry.isYou && <span>Essa é sua posição</span>}</div>
                      <strong className="rank-volume">{formatMl(entry.totalMl)}</strong>
                      {entry.isYou ? <span className="you-badge">VOCÊ</span> : <span className="rank-trend"><ArrowUpRight size={14} /></span>}
                    </div>
                  )) : (
                    <EmptyState
                      icon={RankingIcon}
                      strokeWidth={themeConfig.iconStrokeWidth}
                      title={isDemoMode ? 'Ranking demonstrativo vazio' : 'Ainda não há participantes no ranking'}
                      description={isDemoMode ? 'Os participantes de demonstração aparecerão aqui.' : 'Os resultados aparecerão conforme os usuários registrarem seus consumos.'}
                    />
                  )}
                </div>
              </div>
              <p className="ranking-footnote"><Sparkles size={14} /> {isDemoMode ? 'Modo demonstração: participantes e totais ilustrativos.' : 'Ranking atualizado a partir dos consumos registrados.'}</p>
              {lastRefresh && <span className="refresh-label">Atualizado às {new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(lastRefresh)}</span>}
            </section>

  );
}
