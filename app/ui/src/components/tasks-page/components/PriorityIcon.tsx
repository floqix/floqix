import type { ReactNode } from 'react';
import { ArrowDown, ArrowUp, DangerSquare, Minus } from '@mynaui/icons-react';
import type { TaskPriority } from '@/lib/task-priority/taskPriority';

// How much a task matters (priority), as a 14px icon, as Jira marks an issue's priority:
// urgent, a warning square in the danger red; high, an arrow up in the caution amber;
// medium, a dash in grey; low, an arrow down in light grey; and no priority, a dash in
// light grey. Screen readers skip it: the words beside it say the rest.
interface PriorityIconProps {
  priority: TaskPriority;
}

// Each priority's icon, by the text the priority is saved as. The icons are React's, so
// they're here, in the page, rather than in the priority's class, which the main process
// runs too.
const ICONS = new Map<string, ReactNode>([
  ['urgent', <DangerSquare size={14} aria-hidden="true" className="shrink-0 text-destructive" />],
  ['high', <ArrowUp size={14} aria-hidden="true" className="shrink-0 text-caution" />],
  ['medium', <Minus size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />],
  ['low', <ArrowDown size={14} aria-hidden="true" className="shrink-0 text-passive" />],
  ['none', <Minus size={14} aria-hidden="true" className="shrink-0 text-passive" />],
]);

export function PriorityIcon({ priority }: PriorityIconProps) {
  return ICONS.get(priority.text);
}
