export interface ChangelogEntry {
  version: string;
  label: string;
  date: string;
  items: string[];
}

export const CHANGELOG_ENTRIES: ChangelogEntry[] = [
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
