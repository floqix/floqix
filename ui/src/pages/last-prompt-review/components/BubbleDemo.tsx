import { useSyncExternalStore } from 'react';
import type { DockedBubble } from '@/pages/last-prompt-review/lib/interfaces/DockedBubble';
import type { PromptViewProps } from '@/pages/last-prompt-review/lib/interfaces/PromptViewProps';
import { DemoChat } from './demo-chat/DemoChat';

// The option where your message's own bubble stays in the strip over the conversation.
export function BubbleDemo() {
  return <DemoChat hint="Click the bubble at the top, then click there again. Then scroll slowly past the long message, both ways." Strip={StayingBubbles} />;
}

// Your messages' bubbles as they reach the top of the conversation: each goes on up into
// the strip and stays there, rolled up to its first line, until the next one arrives and
// pushes it out (see PromptsAbove, which says where each is).
//
// Under the one that stays is a button that goes to its message, with the whole message in
// a tooltip. The button keeps its place while the bubbles come and go over it, and is as
// wide as the widest of them, so clicking again in the same place, however soon, or
// pressing Enter again, goes on to the one before.
function StayingBubbles({ prompts, texts }: PromptViewProps) {
  const bubbles = useSyncExternalStore(prompts.subscribe, prompts.docked);
  const index = useSyncExternalStore(prompts.subscribe, prompts.inStrip);
  const text = index < 0 ? undefined : texts[index];

  function handleClick() {
    prompts.goTo(index);
  }

  return (
    <>
      {text && (
        <button
          type="button"
          aria-label={`Go to your message: ${text}`}
          title={text}
          onClick={handleClick}
          className="peer/strip absolute top-[5px] right-0 h-[34px] w-[min(78%,560px)] cursor-pointer outline-none"
        />
      )}
      {bubbles.map((bubble) => (
        <StayingBubble key={bubble.index} bubble={bubble} text={texts[bubble.index] ?? ''} />
      ))}
    </>
  );
}

// How tall a bubble can be with no room for a second line of its text, in px.
const ONE_LINE_PX = 46;

// One of those bubbles (bubble), drawn as the conversation draws it (see UserMessage), and
// right over it while it's still in view, so it seems to be the same one: 14px near-black
// text on the light grey, 12px in at the sides and 10px from the top, with 10px corners.
// As it rolls up, its last lines fade out, and on one line it's 34px tall, its text 6px
// from its top, with an ellipsis when there's more.
//
// It lets the pointer through to the button under it. The one that stays takes the app's
// quiet fill over its grey while the button is pointed at, and a grey outline 2px out for
// keyboard focus.
interface StayingBubbleProps {
  bubble: DockedBubble;
  text: string;
}

function StayingBubble({ bubble, text }: StayingBubbleProps) {
  const { top, height, width, whole, stays } = bubble;
  const oneLine = !whole && height < ONE_LINE_PX;
  const textTop = Math.min(10, Math.max(6, (height - 22) / 2));

  return (
    <div
      aria-hidden="true"
      className={[
        'pointer-events-none absolute right-0 overflow-hidden rounded-[10px] bg-secondary text-reply text-foreground select-none before:absolute before:inset-0 before:bg-interactive-hover before:opacity-0 before:transition-opacity before:duration-200 before:ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:before:transition-none',
        stays
          ? 'peer-hover/strip:before:opacity-100 peer-focus-visible/strip:outline-2 peer-focus-visible/strip:outline-offset-2 peer-focus-visible/strip:outline-ring peer-active/strip:before:bg-interactive-active'
          : '',
      ].join(' ')}
      style={{ top, height, width }}
    >
      <p
        className={[
          'absolute inset-x-3 whitespace-pre-wrap wrap-break-word',
          oneLine ? 'line-clamp-1' : 'bottom-0 overflow-hidden',
          whole || oneLine ? '' : '[mask-image:linear-gradient(to_bottom,#000_calc(100%_-_24px),transparent)]',
        ].join(' ')}
        style={{ top: textTop }}
      >
        {text}
      </p>
    </div>
  );
}
