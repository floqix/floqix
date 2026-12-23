import { ArrowDown, ArrowUp, DangerSquare, Minus } from '@mynaui/icons-react';
import type { DemoTask } from '@/pages/tasks-dashboard-review/lib/interfaces/DemoTask';

// How much a task matters (priority), as a 14px icon, as Jira marks an issue's priority:
// urgent, a warning square in the danger red; high, an arrow up in the caution amber;
// medium, a dash in grey; low, an arrow down in light grey; and no priority, a dash in
// light grey. Screen readers skip it: the label beside it says the rest.
interface PriorityIconProps {
  priority: DemoTask['priority'];
}

export function PriorityIcon({ priority }: PriorityIconProps) {
  if (priority === 'urgent') return <DangerSquare size={14} aria-hidden="true" className="shrink-0 text-destructive" />;
  if (priority === 'high') return <ArrowUp size={14} aria-hidden="true" className="shrink-0 text-caution" />;
  if (priority === 'medium') return <Minus size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />;
  if (priority === 'low') return <ArrowDown size={14} aria-hidden="true" className="shrink-0 text-passive" />;
  return <Minus size={14} aria-hidden="true" className="shrink-0 text-passive" />;
}
