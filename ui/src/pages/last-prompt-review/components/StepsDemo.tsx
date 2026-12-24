import { useSyncExternalStore } from 'react';
import { ArrowDown, ArrowUp } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import type { PromptViewProps } from '@/pages/last-prompt-review/lib/interfaces/PromptViewProps';
import { DemoChat } from './demo-chat/DemoChat';
import { RollingPrompt } from './RollingPrompt';

// The option with your last prompt on a line that also says which one it is, with arrows
// to go through them both ways.
export function StepsDemo() {
  return <DemoChat hint="Click the message at the top or the arrows beside it, up and down. Then open the side panel, top right." Strip={PromptSteps} />;
}

// The closest of your messages above what the chat shows, on one line, a button that goes
// to it, as in the option with a quiet line; then which of your messages it is, "5 of 6",
// in 12px; and two of the app's quiet icon buttons, which go to the message before and the
// next one, or past the last, to the end. Each fades to half when there's nowhere to go.
// The line is there from your second message on, so the arrows stay where they are.
function PromptSteps({ prompts, texts }: PromptViewProps) {
  const index = useSyncExternalStore(prompts.subscribe, prompts.closest);
  const next = useSyncExternalStore(prompts.subscribe, prompts.next);
  const text = texts.at(index);

  function handleUp() {
    prompts.goTo(index);
  }

  function handleDown() {
    prompts.goTo(next);
  }

  if (texts.length < 2) return null;
  return (
    <div className="flex h-full items-center gap-2">
      {index >= 0 && text ? (
        <>
          <button
            type="button"
            aria-label={`Go to your message: ${text}`}
            title={text}
            onClick={handleUp}
            className="relative isolate -ml-2 flex h-7 min-w-0 flex-1 cursor-pointer items-center rounded-md px-2 text-left text-control text-chat-muted outline-none select-none transition-colors duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 hover:text-foreground hover:before:opacity-100 focus-visible:text-foreground focus-visible:before:opacity-100 active:before:bg-interactive-active motion-reduce:transition-none"
          >
            <RollingPrompt index={index} text={text} />
          </button>
          <span className="shrink-0 text-small text-chat-muted tabular-nums">
            {index + 1} of {texts.length}
          </span>
        </>
      ) : (
        <span className="flex-1" />
      )}
      <div className="flex shrink-0 items-center gap-0.5">
        <IconButton label="Previous message" tooltip="Previous message" disabled={index < 0} onClick={handleUp}>
          <ArrowUp size={14} aria-hidden="true" />
        </IconButton>
        <IconButton label="Next message" tooltip="Next message" disabled={next < 0} onClick={handleDown}>
          <ArrowDown size={14} aria-hidden="true" />
        </IconButton>
      </div>
    </div>
  );
}
