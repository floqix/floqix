import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Tooltip } from 'radix-ui';

// How long the check stays after a copy: long enough to notice, short enough that a
// second copy reads as a second one.
const CONFIRM_MS = 1400;

// Copies a message's text, such as a reply's Markdown, to the clipboard, through the
// native one (see CopyButton.main.ts). A copy that worked swaps the icon for a green
// check for 1.4s; one that didn't says nothing, rather than claim a copy that didn't
// happen.
//
// Its look is a quiet 28px icon button: lucide's 14px copy icon at Myna's 1.5 stroke, in
// the chat's grey (64% of near-black), which stays as it is on hover. Hovering, or
// keyboard focus, shows a 4% fill that starts 4px inside the button's 8px corners and
// grows to its edge over 150ms, and goes at once when the pointer leaves; pressing
// deepens it to 7%. There is no focus ring.
//
// After 400ms on it, or at once with keyboard focus, a tooltip under it says what it
// copies (label, such as "Copy message as markdown"), or "Copied": white, 12px text, 8px
// corners, with a small pointed tip. It fades and grows in over 150ms and doesn't take
// the pointer. Screen readers hear the same words as the button's name.
interface CopyButtonProps {
  text: string;
  label: string;
}

export function CopyButton({ text, label }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function handleClick() {
    window.clipboard.writeText(text).then(
      () => {
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), CONFIRM_MS);
      },
      () => {},
    );
  }

  const name = copied ? 'Copied' : label;

  return (
    <Tooltip.Provider delayDuration={400} disableHoverableContent>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <button
            type="button"
            aria-label={name}
            onClick={handleClick}
            className="relative isolate inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-chat-muted outline-none select-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!"
          >
            {copied ? (
              <Check size={14} strokeWidth={1.5} aria-hidden="true" className="text-success" />
            ) : (
              <Copy size={14} strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side="bottom"
            sideOffset={0}
            className="pointer-events-none z-50 w-fit origin-(--radix-tooltip-content-transform-origin) animate-in rounded-md bg-popover px-3 py-1.5 text-small text-wrap text-foreground shadow-popover fade-in-0 zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
          >
            {name}
            <Tooltip.Arrow className="z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-popover fill-popover" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
