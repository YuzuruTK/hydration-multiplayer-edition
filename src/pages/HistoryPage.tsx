import { CalendarDays, RefreshCw } from 'lucide-react';
import DailyWaterChart from '../components/DailyWaterChart';
import EmptyState from '../components/EmptyState';
import PeriodSelector from '../components/PeriodSelector';
import HistoryStats from './history/HistoryStats';
import HistoryDayGroups from './history/HistoryDayGroups';
import type { HistoryPageProps } from './types';
const HISTORY_TIME_ZONE='America/Sao_Paulo';

export default function HistoryPage({onRefresh,historyLoading,historyDayCount,setHistoryDayCount,historyData,formatHistoryDate,historyError,themeConfig,formatMl,getDateKey,ActivityIcon,historyLastRefresh}:HistoryPageProps) {
 return <section className="history-page">
  <div className="page-heading"><div><h1>Histórico</h1><p>Acompanhe seus registros e sua evolução ao longo dos dias.</p></div><button type="button" className="button button-soft" onClick={onRefresh} disabled={historyLoading}><RefreshCw size={16} className={historyLoading?'spin':''}/> Atualizar</button></div>
  <div className="history-toolbar"><PeriodSelector ariaLabel="Intervalo do histórico" value={historyDayCount} onChange={setHistoryDayCount} options={[{value:7,label:'7 dias'},{value:30,label:'30 dias'},{value:90,label:'90 dias'}] as const}/><span className="ranking-period-note"><CalendarDays size={14}/> {historyData?formatHistoryDate(historyData.from,{day:'2-digit',month:'short'})+' — '+formatHistoryDate(historyData.to,{day:'2-digit',month:'short',year:'numeric'}):'Últimos dias'}</span></div>
  {historyLoading?<EmptyState title="Carregando histórico..." description="Buscando seus registros e estatísticas."/>:historyError?<EmptyState icon={CalendarDays} strokeWidth={themeConfig.iconStrokeWidth} title="Não foi possível carregar o histórico" description={historyError} role="alert"/>:historyData?<><HistoryStats data={historyData} formatMl={formatMl} formatHistoryDate={formatHistoryDate}/><section className="content-section"><div className="section-heading"><h2>Consumo por dia</h2><span className="section-side-note">Cada barra representa um dia</span></div><DailyWaterChart days={historyData.days}/><p className="history-disclaimer">O cálculo de metas passadas usa sua meta diária atual, pois alterações anteriores não são armazenadas por dia.</p></section><section className="content-section history-records-section"><div className="section-heading"><h2>Registros do período</h2><span className="section-side-note">{historyData.logs.length} registros</span></div><HistoryDayGroups days={historyData.days} logs={historyData.logs} ActivityIcon={ActivityIcon} strokeWidth={themeConfig.iconStrokeWidth} formatMl={formatMl} formatHistoryDate={formatHistoryDate} getDateKey={getDateKey} timeZone={HISTORY_TIME_ZONE}/></section></>:null}
  {historyLastRefresh&&<span className="refresh-label">Atualizado às {new Intl.DateTimeFormat('pt-BR',{hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(historyLastRefresh)}</span>}
 </section>;
}
