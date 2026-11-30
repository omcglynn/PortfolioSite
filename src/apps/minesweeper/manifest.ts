import { defineApp } from '../types';

export default defineApp({
  id: 'minesweeper',
  title: 'Minesweeper',
  icon: '/assets/images/icons/minesweeper.png',
  load: () => import('./Minesweeper'),
  // Minesweeper resizes its own window to fit the board.
  width: 260,
  height: 320,
  resizable: false,
  shortcuts: [
    { place: 'desktop', order: 140, label: 'Minesweeper' },
    { place: 'start-programs', order: 40, label: 'Minesweeper' },
  ],
});
