import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { PanelRight } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { SkillList } from '@/components/task-editor/components/SkillList';
import { SidePanelRoom } from '@/lib/sidePanelRoom';
import { AvailableWords } from '../../lib/availableWords';
import { DemoTask } from '../../lib/demoTask';
import { Attention } from '../Attention';
import { DemoTaskPage } from '../DemoTaskPage';
import { AvailablePanel } from './components/AvailablePanel';

const HINT =
  'Pick another project to try each case: website adds nothing, api-server has a server that failed, warehouse is on a host that’s offline, and platform adds a lot. “What Claude has”, at the top right, opens and closes the panel.';

// Said after the hint where the panel can't sit beside the task.
const NARROW =
  'There isn’t room for both here, so the panel covers the task. In a wider window, or with this page open in your browser, it sits beside it, and starts open.';

// Option C: the app's side panel beside the task (AvailablePanel), with all of what Claude has
// in its project, which a button across from Tasks opens and closes, and which stays open as
// you write. Where there isn't room for both, as the app's other side panels do, it covers
// the task, so there it starts closed, and naming a skill from it closes it. While it's
// closed, the button says when a server needs a look.
export function PanelDemo() {
  const task = DemoTask.useDemoTask();
  const roomRef = useRef<HTMLDivElement>(null);
  const covering = SidePanelRoom.useTooNarrow(roomRef);
  // Whether you've opened the panel or closed it, or undefined until you do either.
  const [chosen, setChosen] = useState<boolean | undefined>(undefined);
  const open = chosen ?? !covering;
  const attention = AvailableWords.attention(task.own());

  function handleToggle() {
    setChosen(!open);
  }

  // The description takes no text while the panel covers it, so the panel closes first.
  function handlePick(name: string) {
    if (covering) flushSync(() => setChosen(false));
    task.pickSkill(name);
  }

  return (
    <DemoTaskPage
      task={task}
      hint={covering ? `${HINT} ${NARROW}` : HINT}
      roomRef={roomRef}
      covered={covering && open}
      barEnd={
        <button type="button" aria-expanded={open} onClick={handleToggle} className={PageButtons.QUIET_SM}>
          <PanelRight size={14} aria-hidden="true" />
          What Claude has
          {!open && attention && <Attention state={attention.state} words={attention.words} />}
        </button>
      }
      underDescription={<SkillList skills={task.skills} references={task.references()} whereLabel={task.whereLabel()} onReveal={task.showSkill} />}
      panel={open && <AvailablePanel task={task} covering={covering} onPick={handlePick} onClose={() => setChosen(false)} />}
    />
  );
}
