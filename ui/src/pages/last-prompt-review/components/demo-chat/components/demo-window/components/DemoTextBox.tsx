import type { ReactNode, SubmitEvent } from 'react';
import { SendButton } from '@/components/claude-input/components/text-box/components/SendButton';

// A stand-in for the chat's text box, drawn as it is (see TextBox) but for its pickers and
// for typing in it: it holds one message, ready to send (draft), which its send button
// hands over (onSend), and none while Claude works (working) or once it's sent. What an
// option puts at its top (children) goes over the text.
interface DemoTextBoxProps {
  draft: string;
  working: boolean;
  onSend: () => void;
  children?: ReactNode;
}

export function DemoTextBox({ draft, working, onSend, children }: DemoTextBoxProps) {
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    onSend();
  }

  // The button never stops Claude here, so there's nothing to do.
  function handleStop() {}

  return (
    <form onSubmit={handleSubmit} className="overflow-hidden rounded-2xl border bg-card">
      {children}
      <p className={`mx-7 mt-5 text-prompt ${draft ? 'text-foreground' : 'text-muted-foreground'}`}>{draft || 'Message the agent'}</p>
      <div className="flex justify-end px-3 pt-2 pb-3">
        <SendButton disabled={!draft || working} onStop={handleStop} />
      </div>
    </form>
  );
}
