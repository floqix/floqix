import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { PanelRight } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { SidePanelRoom } from '@/lib/sidePanelRoom';
import { ChatColumn } from '@/pages/permission-diff-review/components/chat-column/ChatColumn';
import { DemoPrompt } from '@/pages/permission-diff-review/components/DemoPrompt';
import { DemoDiff } from '@/pages/permission-diff-review/components/DemoDiff';
import { DemoFrame } from '@/pages/permission-diff-review/components/demo-frame/DemoFrame';
import type { PromptedChatProps } from '@/pages/permission-diff-review/lib/interfaces/PromptedChatProps';
import { DiffPanel } from './components/DiffPanel';

// The option where the prompt keeps its size, and a button on it opens all of the change in the
// side panel.
export function BesideChatDemo() {
  return <DemoFrame hint="Click Open diff. In a narrow page, as in a narrow window, it covers the chat: make this one wider than 920px, or open it in your browser, to see both." Chat={BesideChatChat} />;
}

// While the panel is open, the prompt leaves the change out, and the chat keeps 440px, as it does
// beside a preview.
function BesideChatChat({ sample, answer, takesFocus, onAnswer }: PromptedChatProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const covering = SidePanelRoom.useTooNarrow(rowRef);
  const [opened, setOpened] = useState(false);
  const open = opened && answer === undefined;

  function handleToggle() {
    setOpened(!opened);
  }

  // The focus goes back to the button that opened the panel, once the chat takes it again.
  function handleClose() {
    flushSync(() => setOpened(false));
    openerRef.current?.focus({ preventScroll: true });
  }

  return (
    <div ref={rowRef} className="flex h-full">
      <div inert={open && covering} className={open && !covering ? 'w-[440px] shrink-0' : 'min-w-0 flex-1'}>
        <ChatColumn sample={sample} answer={answer}>
          <DemoPrompt
            sample={sample}
            takesFocus={takesFocus}
            onAnswer={onAnswer}
            aside={
              <button ref={openerRef} type="button" aria-expanded={open} onClick={handleToggle} className={PageButtons.QUIET_SM}>
                <PanelRight size={14} aria-hidden="true" />
                {open ? 'Close diff' : 'Open diff'}
              </button>
            }
          >
            {!open && <DemoDiff sample={sample} size="compact" />}
          </DemoPrompt>
        </ChatColumn>
      </div>
      {open && <DiffPanel sample={sample} covering={covering} onClose={handleClose} onAnswer={onAnswer} />}
    </div>
  );
}
