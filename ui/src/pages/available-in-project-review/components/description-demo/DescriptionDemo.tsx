import { useState } from 'react';
import { DemoTask } from '../../lib/demoTask';
import { AvailablePills } from '../available-pills/AvailablePills';
import { CheckNote } from '../CheckNote';
import { DemoTaskPage } from '../DemoTaskPage';
import { EveryProjectFold } from '../EveryProjectFold';
import { NamedSkillPills } from '../NamedSkillPills';
import { PillRows } from '../PillRows';

const HINT =
  'Pick another project to try each case: website adds nothing, api-server has a server that failed, warehouse is on a host that’s offline, and platform adds a lot. Click a skill with a + to name it in the description.';

// Option D: the app's list of the skills a description names, under it, grown to hold what
// else Claude has: after the skills named, the others the project adds, each with a + that
// names it at once; under them, its MCP servers and plugins; and then what every project
// has, folded away. Beside the project, nothing changes.
export function DescriptionDemo() {
  const task = DemoTask.useDemoTask();
  const [everywhereOpen, setEverywhereOpen] = useState(false);
  const checking = task.stage() === 'checking';
  const offline = task.stage() === 'offline';
  const own = task.drawn(true);
  const skills = own.filter((item) => item.kind === 'skill' && !task.names(item.name));
  const everywhere = task.drawn(false);

  return (
    <DemoTaskPage
      task={task}
      hint={HINT}
      underDescription={
        <div className="grid grid-cols-[72px_minmax(0,1fr)] gap-x-3 gap-y-1.5 border-t border-divider pt-2">
          <div role="group" aria-label="Skills" className="col-span-2 grid grid-cols-subgrid">
            <span className="flex h-6 items-center text-small font-medium text-muted-foreground">Skills</span>
            <div className="flex min-h-6 min-w-0 flex-wrap items-center gap-1.5">
              {task.answered() ? (
                <>
                  <NamedSkillPills task={task} />
                  <AvailablePills items={skills} task={task} addsSkills />
                  {task.references().length + skills.length === 0 && (
                    <span className="text-small text-passive">None named yet. Type / in the description to name one.</span>
                  )}
                </>
              ) : (
                <CheckNote task={task} subject={task.projectName()} />
              )}
            </div>
          </div>
          <PillRows items={own.filter((item) => item.kind !== 'skill')} task={task} under="description" hidden={checking} />
          {!offline && (
            <div className={`col-start-2 ${checking ? 'invisible' : ''}`}>
              <EveryProjectFold task={task} items={everywhere} open={everywhereOpen} onOpenChange={setEverywhereOpen} />
            </div>
          )}
          {everywhereOpen && (
            <PillRows items={everywhere.filter((item) => item.kind !== 'skill' || !task.names(item.name))} task={task} under="description" addsSkills hidden={checking} />
          )}
        </div>
      }
    />
  );
}
