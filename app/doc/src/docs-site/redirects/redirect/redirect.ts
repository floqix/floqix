import { posix } from 'node:path';
import { Html } from '../../html.ts';
import type { Page } from '../../pages/page/page.ts';
import { Pages } from '../../pages/pages.ts';

// What's at a URL that a page had before it moved: an HTML page that sends whoever opens it on to where
// the page is now, as GitHub Pages has no redirects of its own. To search engines, its canonical link
// says the same.
export class Redirect {
  // The URL that the page had, relative to the documentation's home page.
  readonly url: string;
  private readonly page: Page;

  constructor(url: string, page: Page) {
    this.url = url;
    this.page = page;
  }

  // The script keeps the section that a link goes to, which a refresh can't. The refresh is for where no
  // script runs, and for search engines, which take it for a permanent redirect as soon as they read it.
  // Where a browser has both, the script's comes first, and the section stays.
  html() {
    const target = `${posix.relative(this.url, this.page.url)}/`;
    const title = Html.escape(this.page.title);
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>${title} · Floqix docs</title>
<link rel="canonical" href="${Pages.absoluteUrl(this.page.url)}">
<script>location.replace('${target}' + location.hash);</script>
<meta http-equiv="refresh" content="0; url=${target}">
</head>
<body>
<p>This page has moved: <a href="${target}">${title}</a></p>
</body>
</html>
`;
  }
}
