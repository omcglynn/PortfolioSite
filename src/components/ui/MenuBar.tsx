/** A program's menu bar. Items are decorative for now (XP apps always show one). */
export function MenuBar({ items = ['File', 'Edit', 'View', 'Help'] }: { items?: string[] }) {
  return (
    <div className="xp-menubar" role="menubar">
      {items.map((m) => (
        <span key={m} role="menuitem" className="xp-menubar-item">
          {m}
        </span>
      ))}
    </div>
  );
}
