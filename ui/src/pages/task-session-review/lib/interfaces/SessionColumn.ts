import type { ComponentType } from 'react';
import type { SessionCellProps } from './SessionCellProps.ts';

// The column an option adds to the Tasks page's table for the session that picked each
// task up: where it goes (place), how wide it is, in px (width), and what draws its cells
// (Cell). Right before the names (before-name), it has no column header, and Created
// stays. Last, before the ⋮ (last), it takes Created's place, whose day the ID's tooltip
// has instead, and its column header says Session and sorts by it.
export interface SessionColumn {
  place: 'before-name' | 'last';
  width: number;
  Cell: ComponentType<SessionCellProps>;
}
