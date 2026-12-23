import { useState, type KeyboardEvent } from 'react';
import { ArrowLeft } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import type { DemoPreview } from '../../../lib/interfaces/DemoPreview';
import { PreviewActions } from '../../PreviewActions';
import { PreviewPage } from '../../PreviewPage';

// A preview (preview) in the side panel, in the list's place, as a commit's view opens
// there: a back arrow, or Escape, back to the list (onBack); its title and file; Reload
// and Open in browser (see PreviewActions); and under them the page, filling the rest of
// the panel (see PreviewPage).
//
// Its look: a commit view's header, the title in 12px medium near-black over the file in
// 11px grey mono, then the page under a hairline. It slides in from the right over 200ms,
// as a commit's view does, and not under reduced motion.
interface PanelPreviewProps {
  preview: DemoPreview;
  onBack: () => void;
}

export function PanelPreview({ preview, onBack }: PanelPreviewProps) {
  const [reload, setReload] = useState(0);

  function handleBack() {
    onBack();
  }

  function handleReload() {
    setReload((count) => count + 1);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    onBack();
  }

  return (
    <div onKeyDown={handleKeyDown} className="flex h-full animate-in flex-col fade-in-0 slide-in-from-right-4 duration-200 motion-reduce:animate-none">
      <header className="flex shrink-0 items-center gap-1 pt-2.5 pr-12 pb-2 pl-2">
        <IconButton label="Back to the artifacts" title="Back (Esc)" onClick={handleBack}>
          <ArrowLeft size={14} aria-hidden="true" />
        </IconButton>
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="truncate text-small font-medium text-foreground">{preview.title}</p>
          <p className="truncate font-mono text-caption text-muted-foreground">{preview.file}</p>
        </div>
        <PreviewActions preview={preview} onReload={handleReload} />
      </header>
      <div className="min-h-0 flex-1 border-t border-border">
        <PreviewPage preview={preview} reload={reload} />
      </div>
    </div>
  );
}
