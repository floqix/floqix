import { useState } from 'react';
import { Switch } from '@/components/common/Switch';
import type { Task } from '@/lib/bridge';
import { DemoTasks } from '../lib/demoTasks';
import { DemoTasksPage } from './DemoTasksPage';

// Option A: a switch in the toolbar, off at first, that shows the done tasks among the
// others, with how many there are.
export function SwitchDemo() {
  const demo = DemoTasks.useDemoTasks();
  const [showing, setShowing] = useState(false);

  function shows(task: Task) {
    return showing || task.status !== 'done';
  }

  return (
    <DemoTasksPage
      demo={demo}
      shows={shows}
      control={
        <label className="flex h-7 cursor-pointer items-center gap-2 px-1.5 text-small text-foreground">
          <Switch checked={showing} onCheckedChange={setShowing} />
          Show done
          <span className="text-muted-foreground tabular-nums">{demo.done().length}</span>
        </label>
      }
    />
  );
}
