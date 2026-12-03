import { CalendarDays } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import ActivityLogRow from '../../components/ActivityLogRow';
import EmptyState from '../../components/EmptyState';
import type { HistoryDay } from '../../lib/api';
import type { WaterLog } from '../../types';
interface Props { days:HistoryDay[]; logs:WaterLog[]; ActivityIcon:LucideIcon; strokeWidth:number; timeZone:string; formatMl:(amount:number)=>string; formatHistoryDate:(key:string,options?:Intl.DateTimeFormatOptions)=>string; getDateKey:(date:Date)=>string; }
export default function HistoryDayGroups({days,logs,ActivityIcon,strokeWidth,timeZone,formatMl,formatHistoryDate,getDateKey}:Props) {
 const logsByDay=new Map<string,WaterLog[]>();
 for(const log of logs){const key=getDateKey(new Date(log.consumedAt));const group=logsByDay.get(key)??[];group.push(log);logsByDay.set(key,group);}
 if(!logs.length)return <EmptyState icon={CalendarDays} strokeWidth={strokeWidth} title="Nenhum consumo nesse período" description="Quando você registrar água, seus consumos aparecerão aqui."/>;
 return <div className="history-day-list">{[...days].reverse().filter(day=>day.logsCount>0).map(day=>{
  const dayLogs=(logsByDay.get(day.date)??[]).sort((a,b)=>new Date(b.consumedAt).getTime()-new Date(a.consumedAt).getTime());
  return <section className="history-day-group" key={day.date}><div className="history-day-heading"><strong>{formatHistoryDate(day.date)}</strong><span>{formatMl(day.totalMl)} · {day.logsCount} registros</span></div><div className="activity-list">{dayLogs.map(log=><ActivityLogRow key={log.id} log={log} icon={ActivityIcon} strokeWidth={strokeWidth} formatMl={formatMl} timeZone={timeZone}/>)}</div></section>;
 })}</div>;
}
