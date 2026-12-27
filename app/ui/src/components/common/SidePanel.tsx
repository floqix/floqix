import type { ReactNode } from 'react';
import { X } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { Edges } from '@/components/common/lib/edge/edges';
import { ResizablePanel } from '@/components/common/resizable-panel/ResizablePanel';
import { FocusUnderPanel } from '@/lib/focusUnderPanel';
import { KeysPressedOutside } from '@/lib/keysPressedOutside';

// The width in px: 400 to start with, and from 340 to 640 by dragging the left edge,
// leaving what's beside the panel 480 where the page has them.
const DEFAULT_WIDTH = 400;
const MIN_WIDTH = 340;
const MAX_WIDTH = 640;
const ROOM_BESIDE = 480;

// A panel at the right of a page, beside what it's about, such as the details of the
// skill picked in the Skills page's list (SkillDetails). Drag its left edge to resize
// it (see ResizablePanel); each side panel remembers its own width between runs, under
// storageKey. Where the page hasn't room for both (covering; see SidePanelRoom), it
// covers what it's about until it's closed, by its ✕ or Escape, with the focus back on
// what opened it (see FocusUnderPanel). It scrolls on its own. At its top are its title, a
// grey line under it (subtitle) and its ✕ (onClose), then a row of buttons (actions), and
// under them what it says (children), in sections (SidePanelSection).
//
// Its look: in the panel's colour, with a hairline at its left where something is beside
// it, 16px in, its sections 24px apart; the title in 15px semibold with a 12px grey line
// under it and the ✕ at the top right, the buttons 4px apart in a row 12px under them,
// which wraps where the panel is too narrow for them all.
interface SidePanelProps {
  title: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  storageKey: string;
  covering: boolean;
  onClose: () => void;
  children: ReactNode;
}

export function SidePanel({ title, subtitle, actions, storageKey, covering, onClose, children }: SidePanelProps) {
  const panelRef = KeysPressedOutside.useKeysPressedOutside<HTMLElement>(covering, handleKeyDown);
  FocusUnderPanel.useFocusUnderPanel(covering, panelRef);

  function handleClose() {
    onClose();
  }

  // Escape goes back to what the panel covers, with the focus in the panel or outside it
  // (see KeysPressedOutside), unless something took it first, such as a tooltip closing.
  function handleKeyDown(event: KeyboardEvent) {
    if (!covering || event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    onClose();
  }

  return (
    <ResizablePanel
      edge={Edges.LEFT}
      defaultWidth={DEFAULT_WIDTH}
      minWidth={MIN_WIDTH}
      maxWidth={MAX_WIDTH}
      roomBeside={ROOM_BESIDE}
      covering={covering}
      storageKey={storageKey}
    >
      <aside
        ref={panelRef}
        tabIndex={covering ? -1 : undefined}
        aria-label={title}
        onKeyDown={(event) => handleKeyDown(event.nativeEvent)}
        className={`flex h-full flex-col border-border bg-background outline-none ${covering ? '' : 'border-l'}`}
      >
        <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
          <div className="flex flex-col gap-6 p-4">
            <header className="flex flex-col gap-3">
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-subtitle text-foreground">{title}</h2>
                  {subtitle && <p className="truncate text-small text-muted-foreground">{subtitle}</p>}
                </div>
                <IconButton label="Close panel" onClick={handleClose}>
                  <X size={14} aria-hidden="true" />
                </IconButton>
              </div>
              {actions && <div className="flex flex-wrap items-center gap-1">{actions}</div>}
            </header>
            {children}
          </div>
        </div>
      </aside>
    </ResizablePanel>
  );
}

// A section of a side panel: its caption (title), in 12px medium grey, over what it
// says (children).
interface SidePanelSectionProps {
  title: string;
  children: ReactNode;
}

export function SidePanelSection({ title, children }: SidePanelSectionProps) {
  return (
    <section className="flex flex-col gap-1">
      <h3 className="text-small font-medium text-muted-foreground">{title}</h3>
      {children}
    </section>
  );
}
