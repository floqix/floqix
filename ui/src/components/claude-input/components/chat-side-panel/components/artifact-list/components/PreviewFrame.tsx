import { useMemo } from 'react';
import { PreviewDocument } from '../lib/previewDocument';

// A preview's page (html), named for screen readers (title), in a frame of its own that
// fills what it's in. The frame is sandboxed: the page's scripts run, and its forms, but it
// can reach nothing of the app's, open no window and go to no other page on the web, as a
// link you click in it opens in the browser instead (see ExternalLinks in
// src/lib/externalLinks.main.ts); and it loads what it takes from the web alone (see
// PreviewDocument), telling the web nothing of where it's shown. still draws it as a
// thumbnail, as a preview's card does, which takes no pointer, no focus and nothing a
// screen reader reads.
//
// Its look: the page as it draws itself, on the cards' white.
interface PreviewFrameProps {
  html: string;
  title: string;
  still?: boolean;
}

export function PreviewFrame({ html, title, still = false }: PreviewFrameProps) {
  const page = useMemo(() => PreviewDocument.withPolicy(html), [html]);

  return (
    <iframe
      title={title}
      srcDoc={page}
      sandbox="allow-scripts allow-forms"
      referrerPolicy="no-referrer"
      tabIndex={still ? -1 : undefined}
      aria-hidden={still ? true : undefined}
      className={`block h-full w-full border-0 bg-card ${still ? 'pointer-events-none' : ''}`}
    />
  );
}
