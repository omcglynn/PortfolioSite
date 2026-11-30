import { useState } from 'react';
import { useQuest, questItems, QUEST_GROUPS, type QuestGroup } from '../../store/quest';
import '../../styles/eggs.css';

/** "My Computer" opens a checklist of things to find, laid out like XP Explorer's blue task panes. */
export function Quest() {
  const opened = useQuest((s) => s.opened);
  const flags = useQuest((s) => s.flags);
  const reset = useQuest((s) => s.reset);
  const [collapsed, setCollapsed] = useState<Partial<Record<QuestGroup, boolean>>>({});
  const items = questItems({ opened, flags });
  const done = items.filter((i) => i.done).length;
  const complete = done === items.length;

  return (
    <div className="quest">
      <div className="quest-head">
        <p>
          <b>Explore My Computer</b>
          <br />
          {done} of {items.length} found
        </p>
        <progress max={items.length} value={done} aria-label={`${done} of ${items.length} found`} />
      </div>

      {complete && (
        <div className="quest-complete">
          <b>Quest complete!</b> You found everything.
          <button onClick={reset}>Play again</button>
        </div>
      )}

      {QUEST_GROUPS.map((group, gi) => {
        const groupItems = items.filter((i) => i.group === group);
        const groupDone = groupItems.filter((i) => i.done).length;
        const isOpen = !collapsed[group];
        const bodyId = `quest-group-${group}`;
        return (
          <section key={group} className={`task-group${gi === 0 ? ' is-special' : ''}`}>
            <button
              className="task-group-header"
              aria-expanded={isOpen}
              aria-controls={bodyId}
              onClick={() => setCollapsed((c) => ({ ...c, [group]: isOpen }))}
            >
              <span>
                {group} ({groupDone}/{groupItems.length})
              </span>
              <span className={`task-chevron${isOpen ? '' : ' is-down'}`} aria-hidden />
            </button>
            {isOpen && (
              <ul className="task-group-body" id={bodyId}>
                {groupItems.map((item) => {
                  const hidden = !item.done && item.hint;
                  return (
                    <li key={item.label} className={item.done ? 'is-done' : undefined}>
                      <span className={`quest-check${item.done ? ' is-checked' : ''}`} aria-hidden />
                      <span>
                        {hidden ? <i>{item.hint}</i> : item.label}
                        {item.progress && !item.done && ` (${item.progress[0]}/${item.progress[1]})`}
                        <span className="sr-only">{item.done ? ' (done)' : ' (not yet)'}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
