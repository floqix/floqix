import { copyFileSync, cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { BrowserScript } from './browser-script/browserScript.ts';
import { Fonts } from './fonts/fonts.ts';
import { Guide } from './guide/guide.ts';
import { Icons } from './icons/icons.ts';
import { PageHistory } from './page-history/pageHistory.ts';
import { ArticleLayout } from './page-layout/articleLayout.ts';
import { HomeLayout } from './page-layout/homeLayout.ts';
import { HomeRenderer } from './page-renderer/homeRenderer.ts';
import { PageRenderer } from './page-renderer/pageRenderer.ts';
import type { Page } from './pages/page/page.ts';
import { Pages } from './pages/pages.ts';
import { Repository } from './repository/repository.ts';
import { SearchablePage } from './searchable-page/searchablePage.ts';
import { Sitemap } from './sitemap/sitemap.ts';

// Floqix's documentation as the website publishes it, at https://floqix.com/docs/: a plain HTML page
// for each Markdown file in app/doc/pages/, and beside them their pictures, what the search looks
// through, and the stylesheet, script and fonts that they share.
export class DocsSite {
  private readonly repositoryFolder: string;
  // app/doc/, which has all of its source.
  private readonly folder: string;
  private readonly pages: Pages;
  private readonly repository: Repository;
  private readonly guide: Guide;
  private readonly icons: Icons;

  constructor(repositoryFolder: string) {
    this.repositoryFolder = repositoryFolder;
    this.folder = join(repositoryFolder, 'app', 'doc');
    this.pages = new Pages(join(this.folder, 'pages'));
    this.repository = new Repository(repositoryFolder);
    this.guide = new Guide(repositoryFolder, this.repository);
    this.icons = new Icons(join(this.folder, 'icons'), join(repositoryFolder, 'docs', 'logo'));
  }

  // Writes it into a copy of the website's files, in docs/, and its pages into the sitemap there.
  writeTo(website: string) {
    const target = join(website, 'docs');
    const sitemap = new Sitemap(join(website, 'sitemap.xml'));
    for (const page of this.pages.all()) {
      const history = new PageHistory(this.folder, [`pages/${page.file}`, ...page.pictures]);
      DocsSite.write(join(target, page.url, 'index.html'), this.html(page, history));
      sitemap.add(Pages.absoluteUrl(page.url), history.changedOn);
    }
    sitemap.save();
    DocsSite.write(join(target, 'search.json'), JSON.stringify(this.searchEntries()));
    cpSync(join(this.folder, 'images'), join(target, 'images'), { recursive: true });
    this.writeAssets(join(target, 'assets'));
  }

  private html(page: Page, history: PageHistory) {
    const Layout = page.isHome() ? HomeLayout : ArticleLayout;
    return new Layout({
      page,
      pages: this.pages,
      history,
      editUrl: this.repository.editUrlOf(join(this.pages.folder, page.file)),
      guideUrl: this.guide.url,
      renderer: this.rendererOf(page),
      icons: this.icons,
    }).html();
  }

  private rendererOf(page: Page) {
    const Renderer = page.isHome() ? HomeRenderer : PageRenderer;
    return new Renderer(page, this.pages, this.repository, this.icons, this.folder);
  }

  // The home page isn't among them, as all it has is the other pages' titles.
  private searchEntries() {
    const pages = this.pages.groups.flatMap(({ name, pages }) => pages.flatMap((page) => new SearchablePage(page, name, this.rendererOf(page).render()).entries()));
    return [...pages, ...this.guide.entries()];
  }

  // What the pages share. The icons are drawn into the pages themselves, so the notice that their
  // license asks for is here.
  private writeAssets(target: string) {
    mkdirSync(target, { recursive: true });
    copyFileSync(join(this.folder, 'src', 'browser', 'docs.css'), join(target, 'docs.css'));
    copyFileSync(join(this.repositoryFolder, 'THIRD_PARTY_NOTICES.md'), join(target, 'third-party-notices.txt'));
    Fonts.copyTo(target, join(this.folder, 'node_modules'));
    BrowserScript.compileTo(target, this.folder);
  }

  private static write(file: string, text: string) {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  }
}
