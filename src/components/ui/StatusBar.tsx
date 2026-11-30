import type { ReactNode } from 'react';

/** XP.css status bar with one or more fields. */
export function StatusBar({ fields }: { fields: ReactNode[] }) {
  return (
    <div className="status-bar">
      {fields.map((f, i) => (
        <p key={i} className="status-bar-field">
          {f}
        </p>
      ))}
    </div>
  );
}
