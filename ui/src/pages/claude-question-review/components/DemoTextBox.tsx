import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { SendButton } from '@/components/claude-input/components/text-box/components/SendButton';
import { AddButton } from '@/components/common/AddButton';

// The chat's text box, as a demo draws it, with the text box's own look: the white box,
// your text and its hint (placeholder), and the row under it, the + and the model, with
// the send button at its end. Enter, or the button, hands what you typed to onSend and
// empties the box; Shift+Enter starts a new line.
interface DemoTextBoxProps {
  placeholder: string;
  onSend: (text: string) => void;
}

export function DemoTextBox({ placeholder, onSend }: DemoTextBoxProps) {
  const [draft, setDraft] = useState('');
  const text = draft.trim();

  function send() {
    if (text === '') return;
    onSend(text);
    setDraft('');
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    send();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    send();
  }

  return (
    <form onSubmit={handleSubmit} className="cursor-text rounded-2xl border bg-card">
      <textarea
        aria-label="Prompt"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="mx-3 mt-3 block max-h-[calc(10lh+16px)] w-[calc(100%-24px)] resize-none bg-transparent px-4 py-2 text-prompt text-foreground outline-none field-sizing-content [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin] placeholder:text-muted-foreground"
      />
      <div className="flex items-center gap-1.5 px-3 pb-3">
        <div className="flex min-w-0 flex-1 items-center gap-0.5">
          <AddButton label="Add" />
          <p className="flex h-7 items-center px-2 text-control whitespace-nowrap text-muted-foreground select-none">Opus 5.5</p>
        </div>
        <SendButton disabled={text === ''} onStop={() => {}} />
      </div>
    </form>
  );
}
