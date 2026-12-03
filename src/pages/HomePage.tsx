import { Check, ScrollText, Settings2 } from 'lucide-react';
import WaterGlass from '../components/WaterGlass';
import ActivityLogRow from '../components/ActivityLogRow';
import EmptyState from '../components/EmptyState';
import HourlyWaterChart from '../components/HourlyWaterChart';
import { useTheme } from '../theme/ThemeProvider';
import ContainerGrid from './home/ContainerGrid';
import type { ContainerKind } from '../types';
import type { HomePageProps } from './types';

export default function HomePage({getGreeting,greetingName,openGoalModal,openChangelog,formatMl,totalToday,goal,progress,remaining,themeConfig,ActivityIcon,todayLogs,state,addWater,openEditContainer,removeContainer,openNewContainer,HomeIcon,openEditLog,deleteLog}:HomePageProps) {
 const {config}=useTheme();
 const getContainerIcon=(kind:ContainerKind)=>kind==='bottle'?config.icons.containerBottle:kind==='cup'?config.icons.containerCup:config.icons.containerGlass;
 return <>
  <div className="page-heading"><div><h1>{getGreeting()}, {greetingName}</h1></div><div className="page-heading-actions"><button type="button" className="button button-soft" onClick={openChangelog}><ScrollText size={16}/> Novidades</button><button type="button" className="button button-soft" onClick={openGoalModal}><Settings2 size={17}/> Meta diária</button></div></div>
  <section className="hero-grid"><div className="hydration-card"><div className="hydration-card-copy"><span className="card-kicker"><span className="kicker-dot"/> HOJE</span><div className="consumed-amount">{formatMl(totalToday)}</div><div className="goal-caption">de {formatMl(goal)} da sua meta diária</div><div className="progress-track"><div className="progress-fill" style={{width:Math.min(progress,100)+'%'}}/></div><div className="progress-foot"><strong>{Math.round(progress)}% concluído</strong><span>{remaining>0?formatMl(remaining)+' restantes':'Meta alcançada!'}</span></div>{totalToday>=goal&&<div className="goal-reached"><Check size={15}/> Você chegou à sua meta de hoje!</div>}</div>
  <div className="hydration-visual"><div className="visual-orbit orbit-one"/><div className="visual-orbit orbit-two"/><div className="visual-sparkle sparkle-a">✦</div><div className="visual-sparkle sparkle-b">✧</div><WaterGlass progress={progress} consumedMl={totalToday} goalMl={goal}/><div className="glass-label"><ActivityIcon size={14} strokeWidth={themeConfig.iconStrokeWidth}/> cada gole conta</div></div></div></section>
  <section className="content-section hourly-chart-section"><div className="section-heading"><h2>Consumo por hora</h2><span className="section-side-note">ml registrados hoje</span></div><HourlyWaterChart logs={todayLogs}/></section>
  <section className="content-section"><div className="section-heading"><h2>Registrar água</h2></div><ContainerGrid containers={state.containers} formatMl={formatMl} getIcon={getContainerIcon} onAdd={addWater} onEdit={openEditContainer} onDelete={removeContainer} onCreate={openNewContainer}/></section>
  <section className="content-section activity-section"><div className="section-heading activity-heading"><h2>Registros de hoje</h2><span className="activity-count">{todayLogs.length}</span></div>{todayLogs.length===0?<EmptyState icon={HomeIcon} strokeWidth={themeConfig.iconStrokeWidth} title="Seu primeiro gole está esperando!" description="Quando você registrar água, ela vai aparecer aqui."/>:<div className="activity-list">{todayLogs.map(log=><ActivityLogRow key={log.id} log={log} icon={ActivityIcon} strokeWidth={themeConfig.iconStrokeWidth} formatMl={formatMl} onEdit={()=>openEditLog(log)} onDelete={()=>deleteLog(log.id)}/>)}</div>}</section>
 </>;
}
