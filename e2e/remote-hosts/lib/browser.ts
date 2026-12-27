import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { DevTools } from '../../lib/app/dev-tools/devTools.ts';
import type { AppFolders } from '../../lib/app-folders/appFolders.ts';
import { Wait } from '../../lib/app/wait.ts';
import type { LocalPrograms } from './localPrograms.ts';
import { PreparedFiles } from './preparedFiles.ts';

// Your browser on the local machine, which the app opens Claude's page in as it signs Claude
// in: Google Chrome, in a profile of the test's own, with no window. The app opens a link
// through xdg-open, as any program does on Linux, and the one installed among the local
// machine's programs hands the link over here. The browser reaches the mock Claude server by
// Anthropic's names, at address, and everything else as it is, such as the app itself, where
// a sign-in brings it back.
export class Browser {
  // Anthropic's sites that a sign-in goes through.
  private static readonly MOCKED = ['claude.com', 'claude.ai', 'platform.claude.com'];

  private readonly profile: string;
  // The links that the app has opened, a line for each, and how many of them the browser
  // has gone to.
  private readonly links: string;
  private followed = 0;
  private readonly address: string;
  private chrome: ChildProcess | undefined;
  private page: DevTools | undefined;

  constructor(folders: AppFolders, programs: LocalPrograms, address: string) {
    this.address = address;
    // Not in the app's folders, which are deleted as the app closes, before the browser does.
    this.profile = fs.mkdtempSync(path.join(PreparedFiles.FOLDER, 'browser-'));
    this.links = folders.write(['opened-links'], '');
    programs.install('xdg-open', `printf '%s\\n' "$1" >>'${this.links}'`);
  }

  // Goes to the next link that the app opens, and resolves once the page has loaded.
  async followLink() {
    const link = await Wait.until('the app to open a link', async () => fs.readFileSync(this.links, 'utf8').split('\n')[this.followed], { interval: 100 });
    this.followed += 1;
    await this.leaveBy((page) => page.send('Page.navigate', { url: link }));
  }

  // Authorizes Claude Code on Claude's page, where the browser is, and resolves once the page
  // that it goes on to has loaded.
  async authorize() {
    const authorize = "[...document.links].find((link) => link.textContent === 'Authorize')";
    if (!(await (await this.started()).evaluate(`Boolean(${authorize})`))) throw new Error(`The browser isn't on Claude's page to sign in on, but on one that says: ${await this.text()}`);
    await this.leaveBy((page) => page.evaluate(`${authorize}.click()`));
  }

  // Reloads the page until it says something that pattern finds.
  async reloadUntil(pattern: RegExp) {
    await Wait.until(`the page to say ${pattern}`, async () => {
      await this.leaveBy((page) => page.send('Page.reload'));
      return pattern.test(await this.text());
    }, { interval: 1000 });
  }

  // What the page says, as one line.
  async text() {
    const page = await this.started();
    // As innerText is.
    const text = (await page.evaluate('document.body.innerText')) as string;
    return text.replace(/\s+/g, ' ').trim();
  }

  // Whether Claude's page shows a code, for you to paste.
  async showsCode() {
    const page = await this.started();
    return Boolean(await page.evaluate("document.querySelector('code') !== null"));
  }

  // The code that it shows.
  async code() {
    const page = await this.started();
    // As textContent is.
    return (await page.evaluate("document.querySelector('code').textContent")) as string;
  }

  close() {
    this.page?.close();
    this.chrome?.kill();
  }

  // The browser's page, once it has started, which it does the first time it's needed.
  private async started() {
    this.page ??= await this.start();
    return this.page;
  }

  private async start() {
    const mocked = Browser.MOCKED.map((name) => `MAP ${name} ${this.address}`).join(', ');
    const flags = ['--headless=new', '--no-first-run', '--remote-debugging-port=0', '--ignore-certificate-errors', `--host-resolver-rules=${mocked}`, `--user-data-dir=${this.profile}`];
    this.chrome = spawn('google-chrome', [...flags, 'about:blank'], { stdio: 'ignore' });
    const url = await Wait.until('the browser to start', () => this.pageUrl());
    return DevTools.connect(url);
  }

  // Where its page is reached over the DevTools protocol, whose port Chrome writes in its
  // profile once it listens there.
  private async pageUrl() {
    const [port] = fs.readFileSync(path.join(this.profile, 'DevToolsActivePort'), 'utf8').split('\n');
    return DevTools.pageAt(`127.0.0.1:${port}`);
  }

  // Does leave, which has the browser go to another page, or to this one again, and resolves
  // once that has loaded, or fails when it can't be.
  private async leaveBy(leave: (page: DevTools) => Promise<unknown>) {
    const page = await this.started();
    await Browser.loadBy(page, leave);
    // Chrome drops what it's loading when the machine's network changes, as it does each time
    // that another test creates one of its own or removes it.
    while ((await this.text()).includes('ERR_NETWORK_CHANGED')) await Browser.loadBy(page, () => page.send('Page.reload'));
    if (await page.evaluate("location.protocol === 'chrome-error:'")) throw new Error(`The browser couldn't load the page: ${await this.text()}`);
  }

  // Does load, which has page load another in its place, and resolves once that has loaded, or
  // couldn't be: the one before is marked, so it's never taken for the new one.
  private static async loadBy(page: DevTools, load: (page: DevTools) => Promise<unknown>) {
    await page.evaluate('window.left = true');
    await load(page);
    await Wait.until('the page to load in the browser', () => page.evaluate("!window.left && document.readyState === 'complete'"), { interval: 100 });
  }
}
