import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { X } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import type { DemoPreview } from '../../../lib/interfaces/DemoPreview';
import type { DemoSession } from '../../../lib/interfaces/DemoSession';
import { PreviewActions } from '../../PreviewActions';
import { PreviewPage } from '../../PreviewPage';

// A preview (preview) over the whole window, sidebar and all, until its ✕ or Escape
// closes it (onClose): over the page, a bar that names the session that made it
// (session) and the preview, with Reload and Open in browser (see PreviewActions); and
// under it the page, filling the window (see PreviewPage). The ✕ takes the focus as it
// opens, so Escape closes it at once.
//
// Its look: the sidebar's grey around the page, which sits in a white panel with the
// hairline and 10px corners, 8px in, as the chat's centre panel does; the bar 44px, the
// session's name in 13px grey, a slash, and the preview's title in 13px medium
// near-black. It fades in and grows from 98% over 200ms, and doesn't move under reduced
// motion.
interface FullViewProps {
  session: DemoSession;
  preview: DemoPreview;
  onClose: () => void;
}

export function FullView({ session, preview, onClose }: FullViewProps) {
  const [reload, setReload] = useState(0);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeButton.current?.focus();
  }, []);

  function handleClose() {
    onClose();
  }

  function handleReload() {
    setReload((count) => count + 1);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-label={preview.title}
      onKeyDown={handleKeyDown}
      className="pointer-events-auto absolute inset-0 flex animate-in flex-col bg-sidebar fade-in-0 zoom-in-[0.98] duration-200 motion-reduce:animate-none"
    >
      <header className="flex h-11 shrink-0 items-center gap-1 pr-2 pl-4">
        <p className="min-w-0 flex-1 truncate text-control">
          <span className="text-muted-foreground">{session.title}</span>
          <span className="text-passive"> / </span>
          <span className="font-medium text-foreground">{preview.title}</span>
        </p>
        <PreviewActions preview={preview} onReload={handleReload} />
        <IconButton ref={closeButton} label="Close the preview" title="Close (Esc)" onClick={handleClose}>
          <X size={14} aria-hidden="true" />
        </IconButton>
      </header>
      <div className="mx-2 mb-2 min-h-0 flex-1 overflow-hidden rounded-[10px] border border-border">
        <PreviewPage preview={preview} reload={reload} />
      </div>
    </div>
  );
}
