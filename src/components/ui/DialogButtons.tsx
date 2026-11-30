import type { ReactNode } from 'react';

/** Right-aligned OK / Cancel / Apply row at the bottom of a dialog. */
export function DialogButtons({ children }: { children: ReactNode }) {
  return <div className="xp-dialog-buttons">{children}</div>;
}
