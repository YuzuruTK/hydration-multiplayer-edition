import type { WaterHistoryResponse } from '../../lib/api';
interface Props { data:WaterHistoryResponse; formatMl:(amount:number)=>string; formatHistoryDate:(key:string,options?:Intl.DateTimeFormatOptions)=>string; }
export default function HistoryStats({data,formatMl,formatHistoryDate}:Props) {
 const recordCount=data.days.reduce((sum,day)=>sum+day.logsCount,0);
 return <div className="history-stat-grid">
  <article className="history-stat-card"><span>Total no período</span><strong>{formatMl(data.totalMl)}</strong><small>{recordCount} registros</small></article>
  <article className="history-stat-card"><span>Média diária</span><strong>{formatMl(data.averageDailyMl)}</strong><small>Inclui dias sem registro</small></article>
  <article className="history-stat-card"><span>Metas alcançadas</span><strong>{data.goalReachedDays}<small> / {data.days.length} dias</small></strong><small>Considerando a meta atual</small></article>
  <article className="history-stat-card"><span>Melhor dia</span><strong>{data.bestDay?formatMl(data.bestDay.totalMl):'—'}</strong><small>{data.bestDay?formatHistoryDate(data.bestDay.date,{day:'2-digit',month:'short'}):'Sem consumos no período'}</small></article>
 </div>;
}
