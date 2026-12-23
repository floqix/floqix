import { Chat, Layout, X } from '@mynaui/icons-react';
import type { DemoPreview } from '../../../lib/interfaces/DemoPreview';
import { PreviewActions } from '../../PreviewActions';

// The strip of a session's tabs over its centre panel, as the app's planned layout has
// one for each session: Chat, and once a preview has opened in a tab (preview), a tab
// for it, with an ✕ that closes it (onClose). Whichever you're on is selected: the
// preview's while viewing, else Chat; a click on the other goes to onChat or onPreview.
// While on the preview, its Reload and Open in browser sit at the strip's right (see
// PreviewActions), Reload going to onReload.
//
// Its look: a 44px strip over a hairline, the tabs 32px tall with 8px corners, as a
// sidebar row, their 14px icons and 13px names grey, darkening and tinted 4% while
// pointed at; the selected one near-black with the 7% tint. The ✕ is a 20px quiet button
// in the preview's tab.
interface SessionTabsProps {
  preview?: DemoPreview;
  viewing: boolean;
  onChat: () => void;
  onPreview: () => void;
  onClose: () => void;
  onReload: () => void;
}

export function SessionTabs({ preview, viewing, onChat, onPreview, onClose, onReload }: SessionTabsProps) {
  function handleChat() {
    onChat();
  }

  function handlePreview() {
    onPreview();
  }

  function handleClose() {
    onClose();
  }

  return (
    <div role="tablist" aria-label="Session tabs" className="flex h-11 shrink-0 items-center gap-1 border-b border-border px-2">
      <button
        type="button"
        role="tab"
        aria-selected={!viewing}
        onClick={handleChat}
        className={[
          'flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-lg px-2.5 text-control outline-none',
          viewing ? 'text-muted-foreground hover:bg-interactive-hover hover:text-foreground' : 'bg-interactive-active text-foreground',
        ].join(' ')}
      >
        <Chat size={14} aria-hidden="true" />
        Chat
      </button>
      {preview ? (
        <div
          className={[
            'flex h-8 min-w-0 items-center rounded-lg pr-1 text-control',
            viewing ? 'bg-interactive-active text-foreground' : 'text-muted-foreground hover:bg-interactive-hover hover:text-foreground',
          ].join(' ')}
        >
          <button type="button" role="tab" aria-selected={viewing} onClick={handlePreview} className="flex h-full min-w-0 cursor-pointer items-center gap-2 pl-2.5 outline-none">
            <Layout size={14} aria-hidden="true" className="shrink-0" />
            <span className="truncate">{preview.title}</span>
          </button>
          <button
            type="button"
            aria-label={`Close ${preview.title}`}
            onClick={handleClose}
            className="ml-1 flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-interactive-active hover:text-foreground"
          >
            <X size={12} aria-hidden="true" />
          </button>
        </div>
      ) : null}
      {viewing && preview ? (
        <div className="ml-auto flex shrink-0 items-center gap-0.5">
          <PreviewActions preview={preview} onReload={onReload} />
        </div>
      ) : null}
    </div>
  );
}
