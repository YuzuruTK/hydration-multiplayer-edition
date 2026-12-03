import type { User } from '../../types';
interface Props { user:User; isDemoMode:boolean; getInitials:(name:string)=>string; }
export default function ProfileSummary({user,isDemoMode,getInitials}:Props) {
 return <div className="profile-summary"><div className="profile-avatar">{getInitials(user.name)}</div><div className="profile-summary-copy"><strong>{user.name}</strong><span>{user.email}</span><small>Conta {isDemoMode?'de demonstração':'oficial'}</small></div></div>;
}
