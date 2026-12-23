import type { DemoPreview } from '../lib/interfaces/DemoPreview';

// A preview's page (preview), as the app would show a page Claude made: in a frame of its
// own that fills what it's in, sandboxed, so its scripts run but can reach nothing of the
// app's, as it comes from a file Claude wrote rather than from the app. Each new reload
// starts it afresh, as Reload would once Claude has changed the file.
interface PreviewPageProps {
  preview: DemoPreview;
  reload?: number;
}

export function PreviewPage({ preview, reload = 0 }: PreviewPageProps) {
  return <iframe key={reload} title={preview.title} srcDoc={preview.html} sandbox="allow-scripts" className="block h-full w-full border-0 bg-card" />;
}
