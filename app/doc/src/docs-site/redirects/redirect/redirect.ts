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

  // The script keeps the section that a link goes to, which a refresh can't, so there's a refresh only
  // where no script runs. With both, a browser may follow the refresh, and lose the section.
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
<noscript><meta http-equiv="refresh" content="0; url=${target}"></noscript>
</head>
<body>
<p>This page has moved: <a href="${target}">${title}</a></p>
</body>
</html>
`;
  }
}
