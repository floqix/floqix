import { existsSync, readFileSync, writeFileSync } from 'node:fs';

// The website's sitemap, sitemap.xml, which the website's own script writes with the website's own
// pages (see "Release notes" in site/CLAUDE.md). The documentation's pages are added to it, so that
// search engines find them, and hear of each that changes (see "IndexNow" there).
export class Sitemap {
  private readonly file: string;
  private readonly pages: string[] = [];

  constructor(file: string) {
    this.file = file;
  }

  // url is the page's absolute URL, and day when it last changed, such as 2027-01-01.
  add(url: string, day: string) {
    this.pages.push(`  <url><loc>${url}</loc><lastmod>${day}</lastmod></url>\n`);
  }

  // Writes what was added. A website without a sitemap, as on your own machine, gets none.
  save() {
    if (!existsSync(this.file)) return;
    const sitemap = readFileSync(this.file, 'utf8');
    writeFileSync(this.file, sitemap.replace('</urlset>', `${this.pages.join('')}</urlset>`));
  }
}
