import { CalendarDays, RefreshCw, Sparkles, UserRound } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import PeriodSelector from '../components/PeriodSelector';
import RankingRow from './ranking/RankingRow';
import type { RankingPageProps } from './types';

export default function RankingPage({refreshRanking,isDemoMode,refreshing,rankingLoading,rankingPeriod,setRankingPeriod,today,shortDateFormatter,currentUserOutsideTop100,displayedRanking,rankingEntries,rankingError,RankingIcon,themeConfig,getInitials,formatMl,lastRefresh}:RankingPageProps) {
 const isRefreshing=isDemoMode?refreshing:rankingLoading;
 const peopleLabel=isDemoMode?displayedRanking.length+' pessoas':currentUserOutsideTop100?'Top 100 + você':rankingEntries.length===100?'Top 100':rankingEntries.length+' pessoas';
 return <section className="ranking-page">
  <div className="page-heading"><div><h1>Ranking</h1></div><button type="button" className="button button-soft" onClick={refreshRanking} disabled={isRefreshing}><RefreshCw size={16} className={isRefreshing?'spin':''}/> Atualizar</button></div>
  <div className="ranking-toolbar"><PeriodSelector ariaLabel="Período do ranking" role="tablist" value={rankingPeriod} onChange={setRankingPeriod} options={[{value:'day',label:'Hoje'},{value:'week',label:'Esta semana'},{value:'month',label:'Este mês'}] as const}/><span className="ranking-period-note"><CalendarDays size={14}/> {rankingPeriod==='day'?shortDateFormatter.format(today):rankingPeriod==='week'?'Segunda a domingo':'Mês atual'}</span></div>
  <div className="ranking-table-card"><div className="ranking-table-heading"><h2>Classificação</h2><span className="people-count"><UserRound size={15}/> {peopleLabel}</span></div><div className="ranking-table">
   {!isDemoMode&&rankingLoading?<EmptyState title="Carregando ranking..." description="Buscando os resultados mais recentes."/>:!isDemoMode&&rankingError?<EmptyState icon={RankingIcon} strokeWidth={themeConfig.iconStrokeWidth} title="Não foi possível carregar o ranking" description={rankingError} role="alert"/>:displayedRanking.length>0?displayedRanking.map(entry=><RankingRow key={entry.id} entry={entry} getInitials={getInitials} formatMl={formatMl}/>):<EmptyState icon={RankingIcon} strokeWidth={themeConfig.iconStrokeWidth} title={isDemoMode?'Ranking demonstrativo vazio':'Ainda não há participantes no ranking'} description={isDemoMode?'Os participantes de demonstração aparecerão aqui.':'Os resultados aparecerão conforme os usuários registrarem seus consumos.'}/>}
  </div></div>
  <p className="ranking-footnote"><Sparkles size={14}/> {isDemoMode?'Modo demonstração: participantes e totais ilustrativos.':'Ranking atualizado a partir dos consumos registrados.'}</p>
  {lastRefresh&&<span className="refresh-label">Atualizado às {new Intl.DateTimeFormat('pt-BR',{hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(lastRefresh)}</span>}
 </section>;
}
