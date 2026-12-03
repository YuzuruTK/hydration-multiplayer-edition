import { ScrollText } from 'lucide-react';
import ChangelogEntries from './ChangelogEntries';



export default function ChangelogPanel() {
  return (
    <div className="changelog-content">
      <div className="changelog-panel-heading">
        <span className="changelog-panel-icon"><ScrollText size={17} /></span>
        <div><span className="eyebrow">ATUALIZAÇÕES</span><h2>Novidades</h2></div>
      </div>
      <p className="changelog-intro">Confira as novidades do Hydration e o que estamos preparando para as próximas versões.</p>
      <ChangelogEntries />

      <p className="changelog-footnote">As funcionalidades planejadas podem mudar até o lançamento.</p>
    </div>
  );
}
