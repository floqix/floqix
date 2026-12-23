import { ExternalLink, Refresh } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import type { DemoPreview } from '../lib/interfaces/DemoPreview';

// The buttons every option puts over a preview (preview): Reload, which draws the page
// afresh, as after Claude changes its file (onReload), and Open in browser, which says
// where it would open the file, as a demo opens nothing outside the review.
//
// Their look: the app's quiet 24px icon buttons, as a commit's view has, with 14px icons.
interface PreviewActionsProps {
  preview: DemoPreview;
  onReload: () => void;
}

export function PreviewActions({ preview, onReload }: PreviewActionsProps) {
  function handleReload() {
    onReload();
  }

  return (
    <>
      <IconButton label="Reload" tooltip="Reload" onClick={handleReload}>
        <Refresh size={14} aria-hidden="true" />
      </IconButton>
      <IconButton label="Open in browser" tooltip={`Would open ${preview.file} in your browser`}>
        <ExternalLink size={14} aria-hidden="true" />
      </IconButton>
    </>
  );
}
