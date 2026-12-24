import { useState, type ComponentType } from 'react';
import type { PromptViewProps } from '@/pages/last-prompt-review/lib/interfaces/PromptViewProps';
import { DemoBar } from './components/DemoBar';
import { DemoWindow } from './components/demo-window/DemoWindow';

// An option at work in a chat of its own, under a line that says what to try (hint) and
// starts it over. The option draws your last prompt in the strip over the conversation
// (Strip), or at the top of the text box (TextBoxTop).
interface DemoChatProps {
  hint: string;
  Strip?: ComponentType<PromptViewProps>;
  TextBoxTop?: ComponentType<PromptViewProps>;
}

export function DemoChat({ hint, Strip, TextBoxTop }: DemoChatProps) {
  // Which chat it is: a new one starts as the first did.
  const [chatId, setChatId] = useState(() => crypto.randomUUID());

  function handleStartOver() {
    setChatId(crypto.randomUUID());
  }

  return (
    <div className="flex flex-col gap-2.5">
      <DemoBar hint={hint} onStartOver={handleStartOver} />
      <DemoWindow key={chatId} Strip={Strip} TextBoxTop={TextBoxTop} />
    </div>
  );
}
