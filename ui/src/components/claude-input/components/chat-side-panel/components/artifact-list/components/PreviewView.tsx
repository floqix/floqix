import type { KeyboardEvent, RefObject } from 'react';
import { ArrowLeft, ExternalLink, Refresh } from '@mynaui/icons-react';
import { SidePanelCorner } from '@/components/claude-input/components/chat-side-panel/lib/sidePanelCorner';
import { IconButton } from '@/components/common/IconButton';
import type { Host, PreviewArtifact, PreviewPage } from '@/lib/bridge';
import { HostStatuses } from '@/services/hostStatuses';
import { HostUpdateWords } from '@/lib/hostUpdateWords';
import { PreviewFiles } from '../lib/previewFiles';
import { PreviewPageReader } from '../lib/previewPageReader';
import { PreviewFrame } from './PreviewFrame';

// What the view says in place of a page it can't show (page), of the file it reads
// (shown, as the view names it), on host when the chat works on one.
function unshownNote(page: PreviewPage | undefined, shown: string, host: Host | undefined) {
  if (page?.unavailable === 'not-found') return `Can't find ${shown}: Claude may have moved or deleted it.`;
  if (page?.unavailable === 'too-big') return `${shown} is over 20 MB, too big to show here.${host ? '' : ' Open it in your browser instead.'}`;
  if (page?.unavailable === 'not-a-page') return `${shown} isn't a page: its name doesn't end in .html or .htm.`;
  if (page?.unavailable === 'offline' && host) return `Can't show ${shown} while ${host.name} is offline. It shows here once ${host.name} connects.`;
  if (page?.unavailable === 'outdated' && host) {
    return `Can't show pages on ${host.name} yet, as its host server is from an older version of Floqix. ${HostUpdateWords.steps(host)}`;
  }
  return undefined;
}

// A preview Claude made in the chat (preview, as it reported it, with when it did),
// in a view of its own in the side panel, in the list's place, as the user picked from a
// design review, the panel widening for it (see ChatSidePanel): a back arrow, which
// backArrow gets, or Escape, back to the list (onBack); its title, or its file's name when
// Claude gave none, and its file, from the chat's folder (folder) when it's in it (see
// PreviewFiles); Reload, which reads the file again and draws the page afresh, and Open
// in browser; and under them the page, filling the panel while it shows (shown; see
// PreviewFrame), drawn again as Claude reports it anew, once it has changed it. When the
// page can't show, the view says why. In a chat on a host (host), the page is read from
// there, so Reload and Open in browser are disabled while the app can't reach it.
//
// Its look: a commit's view's header, clear of the panel's tabs and button in its top
// right corner (see SidePanelCorner), the title in 12px medium near-black over the file
// in 11px grey mono, then the page under a hairline, or what it says in 14px grey, 16px
// in. It slides in from the right over 200ms, as a commit's view does, and not under
// reduced motion.
interface PreviewViewProps {
  preview: PreviewArtifact & { reportedAt: number; editedAt?: number };
  folder: string | undefined;
  host?: Host;
  shown: boolean;
  backArrow: RefObject<HTMLButtonElement | null>;
  onBack: () => void;
}

export function PreviewView({ preview, folder, host, shown, backArrow, onBack }: PreviewViewProps) {
  const reader = PreviewPageReader.usePreviewPageReader(preview.file, host, preview.editedAt ?? preview.reportedAt, shown);
  const hostStatuses = HostStatuses.useHostStatuses();
  const unreachable = host !== undefined && hostStatuses.statusOf(host.id) !== 'connected';
  const page = reader.page();
  const title = preview.title ?? PreviewFiles.nameOf(preview.file);
  const file = PreviewFiles.fromFolder(preview.file, folder);
  const note = unshownNote(page, file, host);

  function handleBack() {
    onBack();
  }

  function handleReload() {
    reader.read(preview.file, host?.id);
  }

  function handleOpenInBrowser() {
    void window.artifacts.openPreview({ file: preview.file, hostId: host?.id });
  }

  // Escape goes back to the list, unless something in the view took it first; and the
  // chat, seeing it taken, doesn't stop Claude with it.
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    onBack();
  }

  return (
    // Focusable from a click, so Escape goes back from wherever you clicked in it.
    <div tabIndex={-1} onKeyDown={handleKeyDown} className="flex h-full animate-in flex-col outline-none fade-in-0 slide-in-from-right-4 duration-200 motion-reduce:animate-none">
      <header className={`flex shrink-0 items-center gap-1 pt-2.5 pb-2 pl-2 ${SidePanelCorner.CLEAR}`}>
        <IconButton ref={backArrow} label="Back to the artifacts" title="Back (Esc)" onClick={handleBack}>
          <ArrowLeft size={14} aria-hidden="true" />
        </IconButton>
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="truncate text-small font-medium text-foreground">{title}</p>
          <p className="truncate font-mono text-caption text-muted-foreground">{file}</p>
        </div>
        <IconButton label="Reload" tooltip="Reload" disabled={unreachable} onClick={handleReload}>
          <Refresh size={14} aria-hidden="true" />
        </IconButton>
        <IconButton label="Open in browser" tooltip="Open in browser" disabled={unreachable} onClick={handleOpenInBrowser}>
          <ExternalLink size={14} aria-hidden="true" />
        </IconButton>
      </header>
      <div className="min-h-0 flex-1 border-t border-border">
        {note ? (
          <p className="px-4 pt-3 text-body text-muted-foreground">{note}</p>
        ) : shown && page?.html !== undefined ? (
          <PreviewFrame key={reader.readings()} html={page.html} title={title} />
        ) : null}
      </div>
    </div>
  );
}
