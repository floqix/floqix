import { useMemo, useRef, useState, type ComponentType } from 'react';
import { SidePanelToggle } from '@/components/claude-input/components/chat-side-panel/components/SidePanelToggle';
import { MessageList } from '@/components/claude-input/components/message-list/MessageList';
import { DemoConversation } from '@/pages/last-prompt-review/lib/demoConversation';
import type { PromptViewProps } from '@/pages/last-prompt-review/lib/interfaces/PromptViewProps';
import { PromptsAbove } from '@/pages/last-prompt-review/lib/promptsAbove';
import { DemoSidePanel } from './components/DemoSidePanel';
import { DemoTextBox } from './components/DemoTextBox';

// A chat as the app lays one out (see ClaudeInput), 560px tall: the strip over the
// conversation, 44px, with the side panel's button in its corner; the app's own
// conversation (MessageList), with its scrollbar and its button back to the latest
// message; and a stand-in for the text box, which sends the one message it has ready. The
// side panel's button opens a stand-in for the panel, to see the chat narrow.
//
// The option being tried draws your last prompt in the strip (Strip), over the
// conversation where it reaches past it, or at the top of the text box (TextBoxTop).
interface DemoWindowProps {
  Strip?: ComponentType<PromptViewProps>;
  TextBoxTop?: ComponentType<PromptViewProps>;
}

export function DemoWindow({ Strip, TextBoxTop }: DemoWindowProps) {
  const chatRef = useRef<HTMLDivElement>(null);
  const conversation = DemoConversation.useDemoConversation();
  const prompts = PromptsAbove.usePromptsAbove(chatRef);
  const [panelOpen, setPanelOpen] = useState(false);
  const { messages, workingSince, steps, draft } = conversation.state();
  const texts = useMemo(() => messages.filter((message) => message.role === 'user').map((message) => message.text), [messages]);

  function handleToggle() {
    setPanelOpen(!panelOpen);
  }

  return (
    <div className="relative flex h-[560px] overflow-hidden rounded-[10px] border border-border bg-background">
      <div
        ref={chatRef}
        onScrollCapture={prompts.measure}
        onScrollEndCapture={prompts.landed}
        className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden pr-11 pl-4"
      >
        <div className="relative z-10 h-11 shrink-0">
          <div className="centre-column relative h-full">{Strip && <Strip prompts={prompts} texts={texts} />}</div>
        </div>
        <MessageList messages={messages} workingSince={workingSince} steps={steps} cwd={undefined} />
        <div className="centre-column pb-3">
          <DemoTextBox draft={draft} working={workingSince !== null} onSend={conversation.send}>
            {TextBoxTop && <TextBoxTop prompts={prompts} texts={texts} />}
          </DemoTextBox>
        </div>
      </div>
      {panelOpen && <DemoSidePanel />}
      <div className="absolute top-2 right-2 z-30">
        <SidePanelToggle open={panelOpen} onToggle={handleToggle} />
      </div>
    </div>
  );
}
