import { Circle } from '@mynaui/icons-react';

// How the mark draws Myna's icon, as a tab's status mark does: 12px, cropped to the
// 18-unit frame Myna draws in, with the stroke thinned to match.
const ICON = { size: 12, viewBox: '1.2 1.2 21.6 21.6', stroke: 1.35 };

// The mark at the start of a task's row: an empty ring in light grey (passive), as a
// task is only written down for now, as Linear draws an issue to do. It takes the room a
// session's status mark takes (see StatusMark), so a task's name starts where a
// session's title does. Screen readers skip it.
export function TaskMark() {
  return (
    <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center px-1.5">
      <Circle {...ICON} className="-mx-0.5 shrink-0 text-passive" />
    </span>
  );
}
