import { useState } from 'react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { AvailableWords } from '../../lib/availableWords';
import { DemoTask } from '../../lib/demoTask';
import { Attention } from '../Attention';
import { CheckNote } from '../CheckNote';
import { DemoTaskPage } from '../DemoTaskPage';
import { EveryProjectFold } from '../EveryProjectFold';
import { PillRows } from '../PillRows';
import { NamedSkills } from './components/NamedSkills';

const HINT =
  'Pick another project to try each case: website adds nothing, api-server has a server that failed, warehouse is on a host that’s offline, and platform adds a lot. Click a name for what it is, and the line beside the project to fold the names away.';

// Option B: the line beside the project that A has, which unfolds, in place, the names of
// what the project adds, a row each for skills, MCP servers and plugins, and under them what
// every project has, folded away. It starts unfolded. The list of the skills the description
// names says that it's of those (NamedSkills), as there are now two lists of skills.
//
// Its look: the line in 12px grey, at least 28px tall, with the 14px chevron of what folds
// before it, darker, with a 4% fill, as you point at it.
export function NamesDemo() {
  const task = DemoTask.useDemoTask();
  const [open, setOpen] = useState(true);
  const [everywhereOpen, setEverywhereOpen] = useState(false);
  const checking = task.stage() === 'checking';
  const offline = task.stage() === 'offline';
  const attention = AvailableWords.attention(task.own());

  function handleToggle() {
    setOpen(!open);
  }

  return (
    <DemoTaskPage
      task={task}
      hint={HINT}
      besideProject={
        offline ? (
          <span className="pl-1">
            <CheckNote task={task} />
          </span>
        ) : (
          <button
            type="button"
            aria-expanded={open}
            onClick={handleToggle}
            className="flex min-h-7 max-w-full cursor-pointer flex-wrap items-center gap-x-2 gap-y-0.5 rounded-md py-1 pr-2 pl-1 text-left text-small text-muted-foreground outline-none hover:bg-interactive-hover hover:text-foreground focus-visible:bg-interactive-hover focus-visible:text-foreground"
          >
            <span className="flex items-center gap-1">
              <CollapseChevron open={open} animated />
              {AvailableWords.summary(task)}
            </span>
            {!open && attention && <Attention state={attention.state} words={attention.words} />}
          </button>
        )
      }
      underProject={
        open && !offline ? (
          <>
            <PillRows items={task.drawn(true)} task={task} under="project" hidden={checking} />
            <div className={`col-start-2 ${checking ? 'invisible' : ''}`}>
              <EveryProjectFold task={task} items={task.drawn(false)} open={everywhereOpen} onOpenChange={setEverywhereOpen} />
            </div>
            {everywhereOpen && <PillRows items={task.drawn(false)} task={task} under="project" hidden={checking} />}
          </>
        ) : null
      }
      underDescription={<NamedSkills task={task} />}
    />
  );
}
