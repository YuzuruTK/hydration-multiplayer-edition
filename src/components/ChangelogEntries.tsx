import { CHANGELOG_ENTRIES } from '../data/changelog';

export default function ChangelogEntries() {
  return (
    <>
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
    </>
  );
}
