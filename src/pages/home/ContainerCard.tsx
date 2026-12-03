import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { WaterContainer } from '../../types';
interface Props { container:WaterContainer; formatMl:(amount:number)=>string; Icon:LucideIcon; onAdd:(container:WaterContainer)=>void; onEdit:(container:WaterContainer)=>void; onDelete:(id:string)=>void; }
export default function ContainerCard({container,formatMl,Icon,onAdd,onEdit,onDelete}:Props) {
 return <div className="container-card">
  <button type="button" className="container-add" onClick={()=>onAdd(container)} aria-label={'Adicionar '+formatMl(container.amountMl)+' com '+container.name}>
   <div className={'container-illustration '+container.kind}><Icon size={21}/></div><strong>{container.name}</strong><span>{formatMl(container.amountMl)}</span><span className="add-hint"><Plus size={15}/> Adicionar</span>
  </button>
  <div className="container-actions"><button type="button" aria-label={'Editar '+container.name} onClick={()=>onEdit(container)}><Pencil size={13}/></button><button type="button" aria-label={'Excluir '+container.name} onClick={()=>onDelete(container.id)}><Trash2 size={13}/></button></div>
 </div>;
}
