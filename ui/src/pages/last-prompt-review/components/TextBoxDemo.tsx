import { useSyncExternalStore } from 'react';
import { ArrowUp } from '@mynaui/icons-react';
import type { PromptViewProps } from '@/pages/last-prompt-review/lib/interfaces/PromptViewProps';
import { DemoChat } from './demo-chat/DemoChat';
import { RollingPrompt } from './RollingPrompt';

// The option with your last prompt at the top of the text box.
export function TextBoxDemo() {
  return <DemoChat hint="Click the line at the top of the text box, then click it again. Then press send, and watch it as Claude works." TextBoxTop={PromptOnTextBox} />;
}

// The closest of your messages above what the chat shows, on a line across the top of the
// text box, over a hairline, a button that goes to it: a 14px up arrow and the message in
// 12px, in the chat's grey, 36px tall, its arrow 16px in. Pointing at it, or keyboard
// focus, darkens it to near-black on a 4% fill, and says the whole message in a tooltip.
// With no message above, there's no line, and the box is that much shorter.
function PromptOnTextBox({ prompts, texts }: PromptViewProps) {
  const index = useSyncExternalStore(prompts.subscribe, prompts.closest);
  const text = texts.at(index);

  function handleClick() {
    prompts.goTo(index);
  }

  if (index < 0 || !text) return null;
  return (
    <button
      type="button"
      aria-label={`Go to your message: ${text}`}
      title={text}
      onClick={handleClick}
      className="flex h-9 w-full cursor-pointer items-center gap-1.5 border-b border-border px-4 text-left text-small text-chat-muted outline-none select-none transition-colors duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-interactive-hover hover:text-foreground focus-visible:bg-interactive-hover focus-visible:text-foreground active:bg-interactive-active motion-reduce:transition-none"
    >
      <ArrowUp size={14} aria-hidden="true" className="shrink-0" />
      <RollingPrompt index={index} text={text} />
    </button>
  );
}
