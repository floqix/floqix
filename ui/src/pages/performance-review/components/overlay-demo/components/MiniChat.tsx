import { useState, type ChangeEvent, type KeyboardEvent, type ReactNode } from 'react';

// The keys that change nothing on their own, which the demo doesn't time.
const MODIFIERS = ['Shift', 'Control', 'Alt', 'Meta', 'CapsLock'];

// Option E's chat: the centre panel with a short conversation and the text box, which you
// can type in. Each key you press there is reported (onKey), for the overlay to time it;
// Enter empties the box, as sending would, though nothing is sent. What floats over the
// chat (overlay) sits in its top right corner.
//
// Its look: the centre panel's canvas grey with 12px corners and the hairline round it,
// 420px tall; your message in its grey bubble and the reply under it, in a column up to
// 560px wide; and the text box at the foot, white with 18px corners, as the app's.
interface MiniChatProps {
  onKey: () => void;
  overlay?: ReactNode;
}

export function MiniChat({ onKey, overlay }: MiniChatProps) {
  const [draft, setDraft] = useState('');

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setDraft(event.target.value);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (MODIFIERS.includes(event.key)) return;
    onKey();
    if (event.key === 'Enter') {
      event.preventDefault();
      setDraft('');
    }
  }

  return (
    <div className="relative flex h-[420px] flex-col overflow-hidden rounded-[12px] border border-border bg-background">
      <div className="mx-auto flex min-h-0 w-full max-w-[560px] flex-1 flex-col gap-4 overflow-hidden px-6 pt-8">
        <p className="max-w-[80%] self-end rounded-2xl bg-secondary px-3.5 py-2 text-reply">Make the parser read fractions, such as 1/2 and ½.</p>
        <p className="text-reply">
          The parser now reads fractions. recipes/pancakes.txt loads without crashing, and at --serves 8 the CLI prints 3 cup flour. All 16
          tests pass.
        </p>
      </div>
      <div className="mx-auto w-full max-w-[580px] px-4 pb-4">
        <textarea
          aria-label="Message the agent"
          placeholder="Type here, and watch the overlay"
          rows={2}
          value={draft}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          className="w-full resize-none rounded-[18px] border border-border bg-card px-4 pt-3 pb-9 text-prompt text-foreground outline-none placeholder:text-muted-foreground"
        />
      </div>
      {overlay && <div className="absolute top-3 right-3">{overlay}</div>}
    </div>
  );
}
