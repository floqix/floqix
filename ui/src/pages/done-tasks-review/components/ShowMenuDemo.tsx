import { useState } from 'react';
import { ChevronDown } from '@mynaui/icons-react';
import { FieldMenu } from '@/components/tasks-page/components/FieldMenu';
import type { Task } from '@/lib/bridge';
import { DemoTasks } from '../lib/demoTasks';
import { DemoTasksPage } from './DemoTasksPage';

type Shown = 'open' | 'all' | 'done';

const CHOICES: { value: Shown; label: string }[] = [
  { value: 'open', label: 'Not done' },
  { value: 'all', label: 'All' },
  { value: 'done', label: 'Done' },
];

// Option C: a filter beside Group by, on the tasks that aren't done at first. It narrows
// what a search finds too, as filters do.
export function ShowMenuDemo() {
  const demo = DemoTasks.useDemoTasks();
  const [shown, setShown] = useState<Shown>('open');

  function shows(task: Task) {
    return shown === 'all' || (task.status === 'done') === (shown === 'done');
  }

  return (
    <DemoTasksPage
      demo={demo}
      shows={shows}
      filtersSearch
      control={
        <FieldMenu<Shown> label="Show" value={shown} look="toolbar" options={CHOICES} onChange={setShown}>
          <span className="text-muted-foreground">Show</span>
          {CHOICES.find((each) => each.value === shown)?.label}
          <ChevronDown size={14} aria-hidden="true" className="opacity-50" />
        </FieldMenu>
      }
    />
  );
}
