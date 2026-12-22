import { Github } from '@mynaui/icons-react';
import { Tooltip } from 'radix-ui';

// The look of the chat's quiet copy button, which it sits beside (see CopyButton), kept
// whole for Tailwind to find.
const QUIET =
  'relative isolate inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-chat-muted outline-none select-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!';

// A button with GitHub's mark that opens a commit on GitHub (address), which in the
// demos only says what it would open (onOpen). Its tooltip, and its name for screen
// readers, say what it does (label, such as "Open on GitHub").
//
// Its look, as the copy button's beside it: a quiet 28px icon button, the 14px mark in
// the chat's grey, a 4% fill growing to its edge over 150ms while pointed at, and the
// tooltip under it after 400ms.
interface GitHubButtonProps {
  address: string;
  label: string;
  onOpen: (address: string) => void;
}

export function GitHubButton({ address, label, onOpen }: GitHubButtonProps) {
  function handleClick() {
    onOpen(address);
  }

  return (
    <Tooltip.Provider delayDuration={400} disableHoverableContent>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <button type="button" aria-label={label} onClick={handleClick} className={QUIET}>
            <Github size={14} aria-hidden="true" />
          </button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side="bottom"
            sideOffset={0}
            className="pointer-events-none z-50 w-fit origin-(--radix-tooltip-content-transform-origin) animate-in rounded-md bg-popover px-3 py-1.5 text-small text-wrap text-foreground shadow-popover fade-in-0 zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
          >
            {label}
            <Tooltip.Arrow className="z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-popover fill-popover" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
