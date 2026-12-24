import { StatusIcon } from '@/components/tasks-page/components/StatusIcon';

// To do, in a sentence, drawn as the status menu and the table draw it, so you know it when
// you see it there: its ring, then its name in near-black, 4px apart, never on two lines.
export function ToDoName() {
  return (
    <span className="inline-flex items-center gap-1 align-bottom whitespace-nowrap text-foreground">
      <StatusIcon status="todo" />
      To do
    </span>
  );
}
