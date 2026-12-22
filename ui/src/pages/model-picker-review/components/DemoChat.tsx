import { useState, type FormEvent, type ReactNode } from 'react';
import type { PermissionMode } from '@/lib/bridge';
import { AddButton } from '@/components/common/AddButton';
import { ContextMeter } from '@/components/claude-input/components/text-box/components/context-meter/ContextMeter';
import { PermissionModePicker } from '@/components/claude-input/components/text-box/components/permission-mode-picker/PermissionModePicker';
import { SendButton } from '@/components/claude-input/components/text-box/components/SendButton';

// How full the demo's conversation is, for the context meter: a fifth of the window.
const CONTEXT = { used: 186_000, window: 1_000_000 };

// A chat as the demos draw it: a strip of the conversation's background, with a hint at
// its top, and at its foot the chat's text box, as wide as the chat's column, drawn with
// the text box's own look and parts: your text, and the row under it, with the +, the
// context meter, then what the demo puts where the model label is today (children), and
// at the row's end the permission mode picker and the send button. Menus open upward,
// over the conversation, as they would in a chat. Nothing is sent.
interface DemoChatProps {
  children: ReactNode;
}

export function DemoChat({ children }: DemoChatProps) {
  const [draft, setDraft] = useState('');
  const [mode, setMode] = useState<PermissionMode>('auto');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  return (
    <div className="flex h-[400px] flex-col justify-between gap-4 rounded-[12px] border border-border bg-background p-4">
      <p className="text-small text-passive">Try the model under the text box.</p>
      <form onSubmit={handleSubmit} className="mx-auto w-full max-w-3xl cursor-text rounded-2xl border bg-card">
        <textarea
          aria-label="Prompt"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Ask Claude to build, fix or explain something"
          className="mx-3 mt-3 block max-h-[calc(10lh+16px)] w-[calc(100%-24px)] resize-none bg-transparent px-4 py-2 text-prompt text-foreground outline-none field-sizing-content [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin] placeholder:text-muted-foreground"
        />
        <div className="flex items-center gap-1.5 px-3 pb-3">
          <div role="group" aria-label="Message tools" className="flex min-w-0 flex-1 items-center gap-0.5">
            <AddButton label="Add" />
            <ContextMeter context={CONTEXT} />
            {children}
          </div>
          <PermissionModePicker mode={mode} onChange={setMode} />
          <SendButton disabled={draft.trim() === ''} onStop={() => {}} />
        </div>
      </form>
    </div>
  );
}
