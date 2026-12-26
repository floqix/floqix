import { SkillList } from '@/components/task-editor/components/SkillList';
import { DemoTask } from '../../lib/demoTask';
import { CheckNote } from '../CheckNote';
import { DemoTaskPage } from '../DemoTaskPage';
import { AvailablePopover } from './components/AvailablePopover';

const HINT =
  'Pick another project to try each case: website adds nothing, api-server has a server that failed, warehouse is on a host that’s offline, and platform adds a lot. Click the line beside the project to see what it adds.';

// Option A: beside the project, a line that says how many skills, MCP servers and plugins it
// adds, and whether a server needs a look, which opens them all (AvailablePopover). Under the
// description, the app's list of the skills it names, as it is.
export function SummaryDemo() {
  const task = DemoTask.useDemoTask();

  return (
    <DemoTaskPage
      task={task}
      hint={HINT}
      besideProject={
        task.answered() ? (
          <AvailablePopover task={task} />
        ) : (
          <span className="pl-2">
            <CheckNote task={task} />
          </span>
        )
      }
      underDescription={<SkillList skills={task.skills} references={task.references()} whereLabel={task.whereLabel()} onReveal={task.showSkill} />}
    />
  );
}
