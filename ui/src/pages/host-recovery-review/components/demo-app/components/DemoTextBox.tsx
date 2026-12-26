import { useState, type ChangeEvent, type FormEvent, type KeyboardEvent } from 'react';
import { SendButton } from '@/components/claude-input/components/text-box/components/SendButton';

// The text box under a demo's chat, which sends what you write (onSend), with Enter or the
// arrow. While the app can't reach the host (named offlineName then), it keeps what you write
// but won't send it, as the app's own does.
interface DemoTextBoxProps {
  offlineName: string | undefined;
  onSend: (text: string) => void;
}

export function DemoTextBox({ offlineName, onSend }: DemoTextBoxProps) {
  const [draft, setDraft] = useState('');
  const sendable = draft.trim() !== '' && offlineName === undefined;

  function send() {
    if (!sendable) return;
    onSend(draft.trim());
    setDraft('');
  }

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setDraft(event.target.value);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    send();
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Enter' || event.shiftKey) return;
    event.preventDefault();
    send();
  }

  function handleStop() {}

  return (
    <form onSubmit={handleSubmit} className="mx-3 mt-2 mb-3 flex shrink-0 items-end gap-2 rounded-2xl border bg-card py-1.5 pr-2 pl-3">
      <textarea
        aria-label="Prompt"
        rows={1}
        value={draft}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={offlineName === undefined ? 'Message Claude' : `You can send once ${offlineName} connects`}
        className="block max-h-24 min-w-0 flex-1 resize-none bg-transparent py-0.5 text-prompt text-foreground outline-none field-sizing-content placeholder:text-muted-foreground"
      />
      <SendButton disabled={!sendable} onStop={handleStop} />
    </form>
  );
}
