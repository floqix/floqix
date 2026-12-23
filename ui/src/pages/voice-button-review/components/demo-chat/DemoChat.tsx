import { useState, type FormEvent, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import type { ModelPick, PermissionMode } from '@/lib/bridge';
import { AddButton } from '@/components/common/AddButton';
import { UserMessage } from '@/components/claude-input/components/message-list/components/user-message/UserMessage';
import { ContextMeter } from '@/components/claude-input/components/text-box/components/context-meter/ContextMeter';
import { EffortPicker } from '@/components/claude-input/components/text-box/components/effort-picker/EffortPicker';
import { ModelPicker } from '@/components/claude-input/components/text-box/components/model-picker/ModelPicker';
import { PermissionModePicker } from '@/components/claude-input/components/text-box/components/permission-mode-picker/PermissionModePicker';
import { SendKeys } from '@/components/claude-input/components/text-box/lib/sendKeys';
import type { DemoTextBox, Situation } from '../../lib/demoTextBox';
import { DictatedText } from './components/DictatedText';
import { SetupNote } from './components/SetupNote';
import { SituationTabs } from './components/SituationTabs';

// How full the demo's conversation is, for the context meter: a fifth of the window.
const CONTEXT = { used: 186_000, window: 1_000_000 };

// What each situation is, over the conversation.
const HINTS: Record<Situation, string> = {
  empty: 'Click the microphone, and a sample sentence plays in place of your voice.',
  draft: "You've typed something already. What you say goes in at the cursor, wherever you put it.",
  working: 'Claude is at work on your last message. What you send now waits its turn.',
  'first-use': 'Nobody has spoken a prompt on this computer yet.',
  'no-microphone': 'This computer has no microphone.',
};

// A chat as the demos draw it, with box for its text box: a strip of the conversation's
// background, with the situations to try the demo in at its top (SituationTabs) and, over
// the box, the last message you sent. The box is as wide as the chat's column, drawn with
// the app's own parts: what the microphone needs, when it needs something (SetupNote), your
// text (DictatedText), and the row under it, which ends with the demo's buttons (children),
// or bar in the row's place, when there is one.
//
// Escape while the microphone is on cancels what you're saying, and Enter sends what's in
// the box. Nothing goes to Claude.
interface DemoChatProps {
  box: DemoTextBox;
  bar?: ReactNode;
  children: ReactNode;
}

export function DemoChat({ box, bar, children }: DemoChatProps) {
  const [mode, setMode] = useState<PermissionMode>('auto');
  const [pick, setPick] = useState<ModelPick>({ model: null, effort: null });
  const sent = box.sent();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    box.send();
    box.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key === 'Escape' && box.dictation.phase() !== 'off') {
      event.preventDefault();
      box.cancel();
    } else if (event.target === box.textareaRef.current && SendKeys.isSend(event)) {
      event.preventDefault();
      box.send();
    }
  }

  // A press on the box around the text puts the cursor in the text, as in the app's (see
  // TextBox).
  function handleMouseDown(event: MouseEvent<HTMLFormElement>) {
    const target = event.target;
    if (event.button !== 0 || !(target instanceof Element) || !event.currentTarget.contains(target)) return;
    if (target.closest('textarea, button, [data-context-meter]')) return;
    event.preventDefault();
    box.focus();
  }

  return (
    <div className="flex h-[360px] flex-col justify-between gap-4 rounded-[12px] border border-border bg-background p-4">
      <div className="flex flex-col gap-3">
        <SituationTabs box={box} />
        <p className="text-small text-muted-foreground">{HINTS[box.situation()]}</p>
      </div>
      <div className="mx-auto w-full max-w-3xl">
        {sent && <UserMessage key={sent.at} text={sent.text} at={sent.at} />}
        <form
          onSubmit={handleSubmit}
          onKeyDown={handleKeyDown}
          onMouseDown={handleMouseDown}
          className="cursor-text rounded-2xl border bg-card"
        >
          <SetupNote setup={box.setup} />
          <DictatedText box={box} />
          {bar ?? (
            <div className="flex items-center gap-1.5 px-3 pb-3">
              <div role="group" aria-label="Message tools" className="flex min-w-0 flex-1 items-center gap-0.5">
                <AddButton label="Add" />
                <ContextMeter context={CONTEXT} />
                <ModelPicker model={pick.model} onChange={(model) => setPick({ ...pick, model })} />
                <EffortPicker model={pick.model} effort={pick.effort} onChange={(effort) => setPick({ ...pick, effort })} />
              </div>
              <PermissionModePicker mode={mode} onChange={setMode} />
              {children}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
