import { useSyncExternalStore } from 'react';
import { ArrowUp } from '@mynaui/icons-react';
import type { PromptViewProps } from '@/pages/last-prompt-review/lib/interfaces/PromptViewProps';
import { DemoChat } from './demo-chat/DemoChat';
import { RollingPrompt } from './RollingPrompt';

// The option with your last prompt as a quiet line in the strip over the conversation.
export function LineDemo() {
  return <DemoChat hint="Click the line at the top, then click it again. Then press send, and watch the top as Claude works." Strip={PromptLine} />;
}

// The closest of your messages above what the chat shows, on one line across the column, a
// button that goes to it: a 14px up arrow and the message in 13px, in the chat's grey, its
// arrow in line with the replies. Pointing at it, or keyboard focus, darkens it to
// near-black on the app's quiet fill, which reaches 8px past the column on each side, and
// says the whole message in a tooltip. With no message above, there's no line.
function PromptLine({ prompts, texts }: PromptViewProps) {
  const index = useSyncExternalStore(prompts.subscribe, prompts.closest);
  const text = texts.at(index);

  function handleClick() {
    prompts.goTo(index);
  }

  if (index < 0 || !text) return null;
  return (
    <div className="flex h-full items-center">
      <button
        type="button"
        aria-label={`Go to your message: ${text}`}
        title={text}
        onClick={handleClick}
        className="relative isolate -mx-2 flex h-7 w-[calc(100%+1rem)] shrink-0 animate-in cursor-pointer items-center gap-1.5 rounded-md px-2 text-left text-control text-chat-muted outline-none select-none fade-in-0 transition-colors duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 hover:text-foreground hover:before:opacity-100 focus-visible:text-foreground focus-visible:before:opacity-100 active:before:bg-interactive-active motion-reduce:animate-none motion-reduce:transition-none"
      >
        <ArrowUp size={14} aria-hidden="true" className="shrink-0" />
        <RollingPrompt index={index} text={text} />
      </button>
    </div>
  );
}
