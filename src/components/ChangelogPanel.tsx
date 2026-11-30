import { ScrollText } from 'lucide-react';

const CHANGELOG_ENTRIES = [
  {
    version: '0.1.0',
    label: 'Em desenvolvimento',
    date: 'Novembro de 2026',
    items: [
      'Gerenciamento de perfil e organização das telas principais.',
      'Reforço da autenticação, validação da API e proteção dos dados.',
      'Testes automatizados e melhorias na documentação do projeto.',
    ],
  },
  {
    version: 'Próxima versão',
    label: 'Planejado',
    date: '',
    items: [
      'Exportação dos dados e opção de exclusão da conta.',
      'Conquistas, objetivos e elementos de gamificação.',
    ],
  },
];

export default function ChangelogPanel() {
  return (
    <div className="changelog-content">
      <div className="changelog-panel-heading">
        <span className="changelog-panel-icon"><ScrollText size={17} /></span>
        <div><span className="eyebrow">PATCH NOTES</span><h2>Novidades do jogo</h2></div>
      </div>
      <p className="changelog-intro">Confira o que chegou ao Hydration e o que estamos preparando para as próximas versões.</p>
      {CHANGELOG_ENTRIES.map((entry) => (
        <section className="changelog-version" key={entry.version}>
          <div className="changelog-version-heading">
            <div><strong>{entry.version}</strong>{entry.date && <span>{entry.date}</span>}</div>
            <span className={entry.label === 'Planejado' ? 'changelog-status planned' : 'changelog-status'}>{entry.label}</span>
          </div>
          <ul>{entry.items.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
      ))}
      <p className="changelog-footnote">As funcionalidades planejadas podem mudar até o lançamento.</p>
    </div>
  );
}
