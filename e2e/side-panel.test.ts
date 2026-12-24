// The chat's side panel, which its button in the chat's top right corner and Ctrl+Shift+B
// open and close, which opens by itself as Claude reports a new commit until you close
// it, whose tabs, beside its button, switch between Artifacts and Performance, the
// session's CPU and memory usage, whose left edge resizes it, which opens a commit in a
// view of its own, which shows the pages Claude makes for you to look at, widening for
// one, and which opens in the chat's place in a window too narrow for both (see
// ui/src/components/claude-input/components/chat-side-panel/). What the Performance tab
// shows is what it measures as the test runs, so its test checks what it's made of rather
// than a screenshot.
import assert from 'node:assert/strict';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { App } from './lib/app/app.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// The width of a window with room for the side panel beside the chat, which the app's
// default one, 800 wide, hasn't.
const BESIDE = 1100;

// A turn in which Claude commits a change (title) as sha, reports the commit, as the app's
// harness skill tells it to, and answers "Committed <sha>."
function committing(sha: string, title: string) {
  return new Turn()
    .call('bash-1', 'Bash', { command: `git commit -am "${title}"`, description: 'Commit the change' })
    .result('bash-1', `[main ${sha}] ${title}\n 1 file changed, 4 insertions(+), 1 deletion(-)`)
    .report('report-1', 'mcp-1', { kind: 'commit', sha, title, branch: 'main' })
    .reply(`Committed ${sha}.`).lines;
}

// Claude's turns: a fix committed, then a test for it.
const FIX = committing('3f2a9c1', 'Fix the sign-in redirect');
const FIX_TEST = committing('b71e04d', 'Test the sign-in redirect');

// The resize handle along the side panel's left edge, the last on the page,
// after the sidebar's.
const EDGE = { selector: '.cursor-col-resize', nth: -1 };

// The side panel's Performance tab, an icon in its top right corner, named for screen
// readers as the sidebar's Performance row is named by its text.
const PERFORMANCE_TAB = { name: 'Performance', within: { selector: 'aside[aria-label="Side panel"]' } };

// Waits until app's side panel is open, or closed. Closed, it waits past the chat's
// right edge, 8px in from the window's, where the chat hides it; open, it has slid in
// over the chat's right side.
function panel(app: App, open: boolean) {
  return app.until(`the side panel to ${open ? 'open' : 'close'}`, `document.querySelector('aside[aria-label="Side panel"]').getBoundingClientRect().left ${open ? '< innerWidth - 100' : '>= innerWidth - 8'}`);
}

// An app with its side panel open beside the chat, in a window width by 600: at 1600, the
// panel has room to grow, as it leaves the chat no less than 560px.
async function opened(t: TestContext, width = BESIDE) {
  const app = await AppFolders.make(t).startApp();
  await app.resize(width, 600);
  await app.click('Open side panel');
  await panel(app, true);
  return app;
}

// The sessions of an app with one, in a project, Shop, in folder.
function shopSessions(folder: string) {
  return { tabs: [{ id: 1, title: 'Session 1', projectId: 1 }], selectedId: 1, nextId: 2, projects: [{ id: 1, name: 'Shop', path: folder, open: true }], nextProjectId: 2 };
}

// Where the shop's repository is on the web.
const ON_GITHUB = 'https://github.com/acme/shop';

// A page Claude made for you to look at, as a mockup: a pricing page's three plans, its
// styles in it, as the app's report_artifact tool tells Claude to keep them.
const PRICING_PAGE = `<!doctype html>
<html><head><title>Pricing</title><style>
body { margin: 0; padding: 32px; font-family: sans-serif; background: #f6f6f8; color: #1c1d21; }
h1 { margin: 0 0 24px; font-size: 28px; text-align: center; }
.plans { display: flex; gap: 16px; justify-content: center; }
.plan { width: 180px; padding: 20px; border: 1px solid #dcdce4; border-radius: 12px; background: #fff; }
.best { border: 2px solid #4f46e5; }
.price { font-size: 32px; font-weight: 700; }
</style></head><body>
<h1>Pick the plan that fits your team</h1>
<div class="plans">
<div class="plan"><h2>Starter</h2><p class="price">$0</p></div>
<div class="plan best"><h2>Team</h2><p class="price">$12</p></div>
<div class="plan"><h2>Business</h2><p class="price">$29</p></div>
</div>
</body></html>
`;

// A page Claude made that's all one link, so a click anywhere in its frame follows it.
const LINK_PAGE = `<!doctype html>
<html><head><title>Pricing</title></head><body style="margin: 0">
<a href="https://example.com/pricing" style="display: block; height: 100vh">See the prices we have today</a>
</body></html>
`;

// What Claude says once it has reported the page.
const PREVIEWED = 'I drew the pricing page with its three plans. The preview is in the side panel.';

// A turn in which Claude writes the page into its file (page) and reports it as a preview,
// as the app's harness skill tells it to, rather than opening it in a browser.
function previewing(page: string) {
  return new Turn()
    .call('write-1', 'Write', { file_path: page, content: '<!doctype html>…' })
    .result('write-1', `File created successfully at: ${page}`)
    .report('report-1', 'mcp-1', { kind: 'preview', file: page, title: 'Pricing page, three plans' })
    .reply(PREVIEWED).lines;
}

// An app, width by 600 (see App.resize), in a project, shop, holding the page, as Claude
// writes it, whose chat has Claude report the page as a preview once it's sent a message.
// At 1600, the panel has room to widen for the page, as it leaves the chat no less than
// 440px while it shows one. The page is the pricing page, unless html is another.
async function shop(t: TestContext, width = BESIDE, html = PRICING_PAGE) {
  const folders = AppFolders.make(t);
  const folder = folders.folder('shop');
  const page = folders.write(['shop', 'mockups', 'pricing.html'], html);
  folders.sessions(shopSessions(folder));
  const app = await folders.startApp({ claude: [previewing(page)] });
  await app.resize(width, 600);
  return app;
}

// Waits until app's page shows the preview's page, in a frame named for the preview's
// title, or for its thumbnail on its card.
function pageShown(app: App, title: string) {
  return app.until(`the frame of ${title}`, `document.querySelector(${JSON.stringify(`aside iframe[title="${title}"]`)}) !== null`);
}

// The page's file, as the preview's card names it: from the project's folder, with the
// separators each system writes.
const FILE = path.join('mockups', 'pricing.html');

test("the side panel's button opens it, sliding in from the right", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.resize(BESIDE, 600);

  // When
  await app.click('Open side panel');
  await panel(app, true);

  // Then
  Screenshots.check({ 'side-panel-open': await app.screenshot() });
});

test('the side panel opens by itself as Claude reports a commit', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [FIX] });
  await app.resize(BESIDE, 600);

  // When
  await app.send('Fix the sign-in redirect, and commit it');
  await panel(app, true);
  await app.find('Committed 3f2a9c1.');

  // Then
  Screenshots.check({ 'side-panel-opens-itself': await app.screenshot() });
});

test("once you've closed the side panel, the next commit Claude reports leaves it closed", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [FIX, FIX_TEST] });
  await app.resize(BESIDE, 600);
  await app.send('Fix the sign-in redirect, and commit it');
  await app.find('Committed 3f2a9c1.');
  await app.click('Close side panel');
  await panel(app, false);

  // When
  await app.send('Add a test for it, and commit that');
  await app.find('Committed b71e04d.');

  // Then
  Screenshots.check({ 'side-panel-stays-closed': await app.screenshot() });
});

test("Open on GitHub, under an open commit's title, opens the commit's page once it's pushed", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  const folder = folders.repository('shop', { 'notes.txt': 'The shop opens in May.\n' });
  const hash = folders.push(folder, `${ON_GITHUB}.git`);
  folders.sessions(shopSessions(folder));
  const app = await folders.startApp({ claude: [committing(hash, 'Start')] });
  await app.resize(BESIDE, 600);
  await app.send('Start the shop, then commit and push it');
  await app.click({ name: 'Start', within: { selector: 'aside[aria-label="Side panel"]' } });

  // When
  // It's disabled until git has said that the commit is pushed.
  await app.click({ selector: 'button:enabled', name: 'Open on GitHub' });
  const line = await app.waitForPrinted(/Hidden, so not opening/);

  // Then
  assert.equal(line.trim().split(' ').at(-1), `${ON_GITHUB}/commit/${hash}`);
});

test('Ctrl+Shift+B closes the side panel', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await opened(t);

  // When
  await app.press('b', { ctrl: true, shift: true });
  await panel(app, false);

  // Then
  Screenshots.check({ 'side-panel-closed': await app.screenshot() });
});

test("the side panel's Performance tab shows the session's CPU and memory usage", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [FIX] });
  await app.resize(BESIDE, 600);
  await app.send('Fix the sign-in redirect, and commit it');
  await app.find('Committed 3f2a9c1.');

  // When
  await app.click(PERFORMANCE_TAB);
  await app.find(/^\d+ processes$/);
  const bars = await app.texts({ selector: 'aside[aria-label="Side panel"] section' });

  // Then
  // The figures are the app's own usage as the test runs, so each reads as 0 here.
  const written = bars.map((bar) => bar.replace(/<?\d+%/g, '0%').replace(/[\d.]+ [KMGT]B/g, '0 GB'));
  assert.deepEqual(written, ['CPU 0% free This session 0% Rest 0%', 'Memory 0 GB free This session 0 GB Rest 0 GB']);
});

test("dragging the side panel's left edge resizes it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await opened(t, 1600);

  // When
  await app.drag(EDGE, { x: -80, y: 0 });

  // Then
  Screenshots.check({ 'side-panel-wider': await app.screenshot() });
});

test("double-clicking the side panel's edge takes it back to its default width", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await opened(t, 1600);
  await app.drag(EDGE, { x: -80, y: 0 });

  // When
  await app.click(EDGE, { count: 2 });

  // Then
  Screenshots.check({ 'side-panel-reset': await app.screenshot() });
});

test('a page Claude reports as a preview shows on a card in the side panel, with a thumbnail of it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await shop(t);

  // When
  await app.send('Draw the pricing page');
  await panel(app, true);
  await app.find(PREVIEWED);
  await app.find(FILE);
  await pageShown(app, 'Thumbnail of Pricing page, three plans');

  // Then
  Screenshots.check({ 'side-panel-preview': await app.screenshot() });
});

test("Open shows a preview's page in the side panel, which widens for it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await shop(t, 1600);
  await app.send('Draw the pricing page');
  await app.find(PREVIEWED);

  // When
  await app.click('Open');
  await app.find('Back to the artifacts');
  await pageShown(app, 'Pricing page, three plans');

  // Then
  Screenshots.check({ 'side-panel-preview-open': await app.screenshot() });
});

test("a link you click in a preview's page opens in the browser, not in the page's place", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await shop(t, 1600, LINK_PAGE);
  await app.send('Draw the pricing page');
  await app.find(PREVIEWED);
  await app.click('Open');
  await pageShown(app, 'Pricing page, three plans');

  // When
  await app.clickInFrame(100, 100);
  const line = await app.waitForPrinted(/Hidden, so not opening/);

  // Then
  assert.match(line, /Hidden, so not opening https:\/\/example\.com\/pricing$/);
});

test("a preview's back arrow goes back to the list, and the panel to its width", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await shop(t, 1600);
  await app.send('Draw the pricing page');
  await app.find(PREVIEWED);
  await app.click('Open');
  await app.find('Back to the artifacts');

  // When
  await app.click('Back to the artifacts');
  await app.find('Open');
  await pageShown(app, 'Thumbnail of Pricing page, three plans');

  // Then
  Screenshots.check({ 'side-panel-preview-back': await app.screenshot() });
});

test("in a window too narrow for both, the side panel's button opens it in the chat's place", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [FIX] });
  await app.resize(App.NARROWEST, 600);
  await app.send('Fix the sign-in redirect, and commit it');
  await app.find('Committed 3f2a9c1.');

  // When
  await app.click('Open side panel');
  await panel(app, true);

  // Then
  Screenshots.check({ 'side-panel-narrow': await app.screenshot() });
});

test("in a window too narrow for both, a commit Claude reports leaves the side panel closed", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [FIX] });
  await app.resize(App.NARROWEST, 600);

  // When
  await app.send('Fix the sign-in redirect, and commit it');
  await app.find('Committed 3f2a9c1.');

  // Then
  Screenshots.check({ 'side-panel-narrow-commit': await app.screenshot() });
});

test("Escape closes a side panel in the chat's place, and Claude works on", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [new Turn().wait(4000).reply('The beds are planted.').lines] });
  await app.resize(App.NARROWEST, 600);
  await app.send('Plant the beds');
  await app.click('Open side panel');
  await panel(app, true);

  // When
  await app.press('Escape');
  await panel(app, false);
  await app.find(/^(The beds are planted\.|You stopped Claude)$/);
  const outcome = await app.texts(/^(The beds are planted\.|You stopped Claude)$/);

  // Then
  assert.deepEqual(outcome, ['The beds are planted.']);
});
