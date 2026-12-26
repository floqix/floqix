import { useRef } from 'react';
import { ChevronDown, X } from '@mynaui/icons-react';
import { Popover } from 'radix-ui';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { IconButton } from '@/components/common/IconButton';
import type { DemoHost } from '../../../lib/demo-host/demoHost';
import { DemoStatus } from '../../../lib/demoStatus';
import { CheckList } from '../../CheckList';
import { DemoOnlyButton } from '../../DemoOnlyButton';
import { NoticeLine } from '../../NoticeLine';

// A host's status as a button, with an arrow after its word, grey while it needs you, which opens
// what's behind it: every check with what puts it right, what's left to do once they all pass,
// and Reconnect. The popover stays open while that goes on. Its ✕, Escape or a click outside
// closes it. While it's open, nothing else can be pressed, so it has the demo's own button too.
interface StatusPopoverProps {
  host: DemoHost;
}

export function StatusPopover({ host }: StatusPopoverProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const { name, where } = host.words;
  const { words, dot, fix } = DemoStatus.of(host);

  // The popover takes the focus itself, so a screen reader starts at its name rather than its ✕.
  function handleOpenAutoFocus(event: Event) {
    event.preventDefault();
    contentRef.current?.focus();
  }

  function handleReconnect() {
    host.reconnect();
  }

  return (
    <Popover.Root modal>
      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label={`${words}, ${name}`}
          className={`-ml-1.5 flex h-6 max-w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-md px-1.5 text-small text-foreground outline-none hover:bg-interactive-active focus-visible:bg-interactive-active data-[state=open]:bg-interactive-active ${fix ? 'bg-secondary font-medium' : ''}`}
        >
          <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${dot}`} />
          <span className="truncate">{words}</span>
          <ChevronDown size={12} aria-hidden="true" className="shrink-0 text-muted-foreground" />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          ref={contentRef}
          align="start"
          sideOffset={4}
          collisionPadding={8}
          aria-label={name}
          onOpenAutoFocus={handleOpenAutoFocus}
          className="z-50 flex max-h-(--radix-popover-content-available-height) w-84 max-w-(--radix-popover-content-available-width) origin-(--radix-popover-content-transform-origin) flex-col gap-3 overflow-y-auto rounded-lg border border-border-overlay bg-popover p-4 text-foreground shadow-popover outline-none [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-98 data-[state=closed]:duration-100 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-98 data-[state=open]:duration-150"
        >
          <header className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <h5 className="truncate text-control font-medium text-foreground">{name}</h5>
              <p className="truncate text-small text-muted-foreground">{where}</p>
            </div>
            <Popover.Close asChild>
              <IconButton label="Close">
                <X size={14} aria-hidden="true" />
              </IconButton>
            </Popover.Close>
          </header>
          <CheckList host={host} />
          <NoticeLine host={host} />
          <div className="flex flex-wrap items-center gap-2 border-t border-divider pt-3">
            <button
              type="button"
              disabled={host.activity() !== undefined}
              onClick={handleReconnect}
              className={fix === 'Reconnect' ? DIALOG_BUTTONS_SMALL.primary : DIALOG_BUTTONS_SMALL.secondary}
            >
              Reconnect
            </button>
            <DemoOnlyButton host={host} />
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
