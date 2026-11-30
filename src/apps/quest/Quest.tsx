import { useQuest, questItems } from '../../store/quest';

/** "My Computer" opens a checklist of things to find on the site. */
export function Quest() {
  const opened = useQuest((s) => s.opened);
  const flags = useQuest((s) => s.flags);
  const reset = useQuest((s) => s.reset);
  const items = questItems({ opened, flags });
  const done = items.filter((i) => i.done).length;
  const percent = Math.round((done / items.length) * 100);

  return (
    <article className="doc quest">
      <h1>Explore My Computer</h1>
      <p>Poke around the desktop to tick these off.</p>
      <ul className="quest-list">
        {items.map((item, i) => (
          <li key={item.label}>
            <input type="checkbox" id={`quest-${i}`} checked={item.done} readOnly tabIndex={-1} />
            <label htmlFor={`quest-${i}`} className={item.done ? 'is-done' : undefined}>
              {item.label}
              {item.progress && ` (${item.progress[0]}/${item.progress[1]})`}
            </label>
          </li>
        ))}
      </ul>
      <div className="quest-progress">
        <progress max={100} value={percent} />
        <span>{percent}% complete</span>
      </div>
      {done === items.length && (
        <div className="quest-complete">
          <strong>Quest Complete!</strong>
          <button onClick={reset}>Play again</button>
        </div>
      )}
    </article>
  );
}
