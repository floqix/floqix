import type { RefCallback } from 'react';
import { Layout } from '@mynaui/icons-react';
import { ArrivalGlow } from '@/components/common/ArrivalGlow';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { ChatTime } from '@/components/claude-input/lib/chatTime';
import type { Host, PreviewArtifact } from '@/lib/bridge';
import { PreviewFiles } from '../lib/previewFiles';
import { PreviewPageReader } from '../lib/previewPageReader';
import { PreviewFrame } from './PreviewFrame';

// A preview Claude made in the chat (preview, as it reported it, with when it first and
// last did),
// on a card of its own, as a pull request has one: a thumbnail of its page, drawn live
// from its file while the panel shows (shown), so a page Claude changes and reports again
// shows as it now is; its title, or its file's name when Claude gave none, the time Claude
// made it, under its day's heading, and when it last edited it, once it has (see
// ChatTime), and its file, from the chat's folder (folder) when it's in it (see PreviewFiles). Then Open, which
// openerRef gets, and which opens it in the panel (onOpen), as a click on the thumbnail
// does. In a chat on a host (host), the page is read from there, and an icon takes the
// thumbnail's place while it can't be. It lights up as it arrives (arrived; see ArrivalGlow).
//
// Its look: a pull request's card, white with the hairline and 10px corners, 12px in; the
// thumbnail 112 by 70px, the page drawn at a tenth of 1120 by 700px, with the hairline
// and 6px corners, or a 16px light grey page icon in its middle until there's a page to
// draw; the title in 13px medium, wrapping onto a second line rather than truncated, the
// lines under it in 11px grey, the file in the mono font; then the app's small grey
// button.
interface PreviewCardProps {
  preview: PreviewArtifact & { reportedAt: number; editedAt?: number };
  folder?: string;
  host?: Host;
  shown: boolean;
  arrived: boolean;
  openerRef: RefCallback<HTMLButtonElement>;
  onOpen: () => void;
}

export function PreviewCard({ preview, folder, host, shown, arrived, openerRef, onOpen }: PreviewCardProps) {
  const reader = PreviewPageReader.usePreviewPageReader(preview.file, preview.editedAt ?? preview.reportedAt, shown, host);
  const html = reader.page()?.html;
  const title = preview.title ?? PreviewFiles.nameOf(preview.file);
  const made = [
    ChatTime.timeOfDay(preview.reportedAt),
    preview.editedAt === undefined ? '' : `Edited ${ChatTime.after(preview.reportedAt, preview.editedAt)}`,
  ]
    .filter(Boolean)
    .join(' · ');

  function handleOpen() {
    onOpen();
  }

  return (
    <div className="relative flex gap-3 rounded-[10px] border border-border bg-card p-3">
      {arrived ? <ArrivalGlow /> : null}
      <div onClick={handleOpen} className="relative h-[70px] w-[112px] shrink-0 cursor-pointer overflow-hidden rounded-md border border-border bg-card">
        {shown && html !== undefined ? (
          <div className="absolute top-0 left-0 h-[700px] w-[1120px] origin-top-left scale-[0.1]">
            <PreviewFrame key={reader.readings()} html={html} title={`Thumbnail of ${title}`} still />
          </div>
        ) : (
          <div className="flex h-full items-center justify-center">
            <Layout size={16} aria-hidden="true" className="text-passive" />
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="line-clamp-2 text-control font-medium wrap-break-word text-foreground">{title}</p>
        <p className="text-caption text-muted-foreground tabular-nums">{made}</p>
        <p className="truncate font-mono text-caption text-muted-foreground">{PreviewFiles.fromFolder(preview.file, folder)}</p>
        <div className="mt-1.5 flex items-center gap-1">
          <button ref={openerRef} type="button" onClick={handleOpen} className={DIALOG_BUTTONS_SMALL.secondary}>
            Open
          </button>
        </div>
      </div>
    </div>
  );
}
