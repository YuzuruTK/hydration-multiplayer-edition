import { ArrowUpRight } from 'lucide-react';
import type { RankingEntry } from '../../lib/api';
interface Props { entry:RankingEntry; getInitials:(name:string)=>string; formatMl:(amount:number)=>string; }
export default function RankingRow({entry,getInitials,formatMl}:Props) {
 return <div className={entry.isYou?'ranking-row is-you':'ranking-row'}>
  <span className={'rank-position '+(entry.position<=3?'top-rank':'')}>{String(entry.position).padStart(2,'0')}</span><div className="rank-avatar">{getInitials(entry.name)}</div><div className="rank-user"><strong>{entry.name}</strong>{entry.isYou&&<span>Essa é sua posição</span>}</div><strong className="rank-volume">{formatMl(entry.totalMl)}</strong>{entry.isYou?<span className="you-badge">VOCÊ</span>:<span className="rank-trend"><ArrowUpRight size={14}/></span>}
 </div>;
}
