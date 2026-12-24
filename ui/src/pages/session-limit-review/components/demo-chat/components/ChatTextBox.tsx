import type { ChangeEvent, FormEvent, KeyboardEvent } from 'react';
import { SendButton } from '@/components/claude-input/components/text-box/components/SendButton';

// A stand-in for the chat's text box, drawn as it is (see TextBox) but for its pickers: a
// white box holding what you've typed (text), which each change reports (onChange), and
// which Enter or its button sends (onSend). While the session runs or waits its turn
// (busy), nothing is sent, and the button stops it (onStop) while the box is empty.
//
// Stop and Send are each a button of their own (key). As one button, stopping a session
// that hasn't started would send its message again: the press puts the message back in the
// box, which turns the button into Send before the browser is done with that press.
interface ChatTextBoxProps {
  text: string;
  busy: boolean;
  onChange: (text: string) => void;
  onSend: (text: string) => void;
  onStop: () => void;
}

export function ChatTextBox({ text, busy, onChange, onSend, onStop }: ChatTextBoxProps) {
  const empty = !text.trim();
  const stops = busy && empty;

  function send() {
    if (!empty && !busy) onSend(text.trim());
  }

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    onChange(event.target.value);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== 'Enter' || event.shiftKey) return;
    event.preventDefault();
    send();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    send();
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border bg-card">
      <textarea
        value={text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        rows={1}
        aria-label="Prompt"
        placeholder="Message the agent"
        className="mx-3 mt-2 block max-h-[calc(4lh+16px)] w-[calc(100%-24px)] resize-none bg-transparent px-2 py-2 text-prompt text-foreground outline-none field-sizing-content placeholder:text-muted-foreground"
      />
      <div className="flex justify-end px-3 pb-3">
        <SendButton key={stops ? 'stop' : 'send'} disabled={!stops && (busy || empty)} stop={stops} label={stops ? 'Stop' : 'Send message'} onStop={onStop} />
      </div>
    </form>
  );
}
