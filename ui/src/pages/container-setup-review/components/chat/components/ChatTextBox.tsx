import { useState, type ChangeEvent, type FormEvent, type KeyboardEvent } from 'react';
import { Circle } from '@mynaui/icons-react';
import { SendButton } from '@/components/claude-input/components/text-box/components/SendButton';

// A stand-in for the chat's text box, drawn as it is (see TextBox) but for its pickers: a
// white box you type in, with a message already in it to try (draft), which Enter or its
// button sends (onSend). Messages held back (held) show over it as the app's queued
// messages do (see QueuedMessages), under a line that says what they wait for (heldFor).
interface ChatTextBoxProps {
  draft: string;
  held: string[];
  heldFor: string;
  onSend: (text: string) => void;
}

export function ChatTextBox({ draft, held, heldFor, onSend }: ChatTextBoxProps) {
  const [text, setText] = useState(draft);

  function send() {
    if (!text.trim()) return;
    onSend(text.trim());
    setText('');
  }

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setText(event.target.value);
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

  // The button only sends here, as nothing in a demo's chat can be stopped.
  function handleStop() {}

  return (
    <div>
      {held.length > 0 && (
        <div className="mx-auto mb-2 w-[calc(100%-2rem)] animate-in overflow-hidden rounded-[20px] border border-border bg-card duration-150 fade-in-0 motion-reduce:animate-none">
          <p className="px-3 pt-2 text-small font-medium text-chat-muted">{heldFor}</p>
          {held.map((message, index) => (
            <div key={index} className="flex h-9 items-center gap-2.5 px-3">
              <Circle size={12} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" className="shrink-0 text-chat-muted" />
              <p className="min-w-0 flex-1 truncate text-small-relaxed text-foreground">{message}</p>
            </div>
          ))}
        </div>
      )}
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
          <SendButton disabled={!text.trim()} onStop={handleStop} />
        </div>
      </form>
    </div>
  );
}
