// The chat's side panel, which its button in the chat's top right corner and Ctrl+Shift+B
// open and close, which opens by itself as Claude reports a new commit, even after you've
// closed it, whose tabs, beside its button, switch between Artifacts and Performance, the
// session's CPU and memory usage, whose left edge resizes it, which lists what Claude made
// by day, which opens a commit in a view of its own, with its whole message, which shows a
// pull request on a card, and the pages Claude makes for you to look at, widening for one,
// and which opens in the chat's place in a window too narrow for both (see
// app/ui/src/components/claude-input/components/chat-side-panel/). What the Performance tab
// shows is what it measures as the test runs, so its tests check what it's made of, and
// how that's laid out, rather than a screenshot.
import assert from 'node:assert/strict';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { App } from './lib/app/app.ts';
import { RightButton } from './lib/app/mouse-buttons/rightButton.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// The side panel's tabs, the icons beside its button.
const PANEL_TABS = { selector: '[aria-label="Side panel tabs"]' };

// A menu that's open, such as a right-click menu.
const MENU = { selector: '[role="menu"]' };

// What you can do with an open commit, under its title.
const COMMIT_ACTIONS = { selector: '[aria-label="Commit actions"]' };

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

// A commit's title, too long for its line in the side panel, and its whole message, with a
// paragraph, whose lines git keeps to 72 characters, a list and a trailer.
const COMMIT_TITLE = "Send people back to the page they were on once they've signed in";
const COMMIT_MESSAGE = `${COMMIT_TITLE}

Signing in always led to the home page, so anyone who had followed a link
to an order had to find the order again. The sign-in form now keeps the
page they came from.

- A page of the shop, such as /orders/1042, is where they go back to.
- Any other address leads to the home page, as it could take them to
  another site.

Co-Authored-By: Claude <noreply@anthropic.com>`;

// A turn in which Claude opens a pull request, with a title and a branch as long as they
// get, for two commits it made on that branch, and reports all three.
const PULL_REQUEST = new Turn()
  .report('report-1', 'mcp-1', { kind: 'commit', sha: '3f2a9c1', title: COMMIT_TITLE, branch: 'worktree-send-people-back-to-the-page-they-were-on' })
  .report('report-2', 'mcp-2', { kind: 'commit', sha: 'b71e04d', title: 'Test the sign-in redirect', branch: 'worktree-send-people-back-to-the-page-they-were-on' })
  .report('report-3', 'mcp-3', {
    kind: 'pull_request',
    url: 'https://github.com/acme/shop/pull/128',
    title: `${COMMIT_TITLE}, and test it`,
    branch: 'worktree-send-people-back-to-the-page-they-were-on',
    base: 'main',
  })
  .reply('I opened pull request 128, with the fix and a test for it.').lines;

// The resize handle along the side panel's left edge, the last on the page,
// after the sidebar's.
const EDGE = { selector: '.cursor-col-resize', nth: -1 };

// The side panel, for what shows in the conversation beside it too.
const SIDE_PANEL = { selector: 'aside[aria-label="Side panel"]' };

// The side panel's Performance tab, an icon in its top right corner, named for screen
// readers as the sidebar's Performance row is named by its text.
const PERFORMANCE_TAB = { name: 'Performance', within: SIDE_PANEL };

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
  await app.click({ name: 'Open side panel' });
  await panel(app, true);
  return app;
}

// An app with its side panel open beside the chat, in which Claude has committed a fix, so
// there's a claude at work for its Performance tab to measure.
async function fixed(t: TestContext) {
  const app = await AppFolders.make(t).startApp({ claude: [FIX] });
  await app.resize(BESIDE, 600);
  await app.send('Fix the sign-in redirect, and commit it');
  await app.find({ name: 'Committed 3f2a9c1.' });
  return app;
}

// The sessions of an app with one, in a project, Shop, in folder.
function shopSessions(folder: string) {
  return { tabs: [{ id: 1, title: 'Session 1', projectId: 1 }], selectedId: 1, nextId: 2, projects: [{ id: 1, name: 'Shop', path: folder, open: true }], nextProjectId: 2 };
}

// Where the shop's repository is on the web.
const ON_GITHUB = 'https://github.com/acme/shop';

// An app in that project whose side panel, beside the chat, lists the commit Claude has
// reported: the shop's latest, with COMMIT_MESSAGE as its message. The shop's repository has
// no remote, so nothing can open the commit on the web, which what would open it says.
async function committed(t: TestContext) {
  const folders = AppFolders.make(t);
  const folder = folders.repository('shop', { 'notes.txt': 'The shop opens in May.\n' }, COMMIT_MESSAGE);
  folders.sessions(shopSessions(folder));
  const app = await folders.startApp({ claude: [committing(folders.latestCommit(folder), COMMIT_TITLE)] });
  await app.resize(BESIDE, 600);
  await app.send("Send people back to where they were once they've signed in");
  await panel(app, true);
  await app.find({ pattern: /^Committed / });
  return app;
}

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

// What Claude made in a session over several days, as the app saves it, in the order Claude
// reported it: the page in the file page first, which it edited today.
function overDays(page: string) {
  const day = 24 * 60 * 60_000;
  return [
    { kind: 'preview', file: page, title: 'Pricing page, three plans', reportedAt: App.NOW - 4 * day, editedAt: App.NOW - 60_000 },
    { kind: 'commit', sha: '5d20f7a', title: 'Lay out the pricing page', branch: 'pricing', reportedAt: App.NOW - day - 60_000 },
    { kind: 'pull_request', url: `${ON_GITHUB}/pull/128`, number: 128, title: 'Add a pricing page', branch: 'pricing', base: 'main', reportedAt: App.NOW - day },
    { kind: 'commit', sha: '3f2a9c1', title: 'Fix the sign-in redirect', branch: 'main', reportedAt: App.NOW - 120_000 },
  ];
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
  await app.click({ name: 'Open side panel' });
  await panel(app, true);

  // Then
  Screenshots.check({ 'side-panel-open': await app.screenshot({ crops: [{ component: 'claude-input/components/chat-side-panel', name: 'side-panel-tabs-without-changes', of: [PANEL_TABS] }, { component: 'claude-input/components/chat-side-panel', name: 'side-panel-toggle-open', of: [{ name: 'Close side panel' }] }, { component: 'claude-input/components/chat-side-panel/components/artifact-list', name: 'empty', of: [SIDE_PANEL] }] }) });
});

test('the side panel opens by itself as Claude reports a commit', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [FIX] });
  await app.resize(BESIDE, 600);

  // When
  await app.send('Fix the sign-in redirect, and commit it');
  await panel(app, true);
  await app.find({ name: 'Committed 3f2a9c1.' });

  // Then
  Screenshots.check({ 'side-panel-opens-itself': await app.screenshot() });
});

test("once you've closed the side panel, the next commit Claude reports opens it again", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [FIX, FIX_TEST] });
  await app.resize(BESIDE, 600);
  await app.send('Fix the sign-in redirect, and commit it');
  await app.find({ name: 'Committed 3f2a9c1.' });
  await app.click({ name: 'Close side panel' });
  await panel(app, false);

  // When
  await app.send('Add a test for it, and commit that');
  await panel(app, true);
  await app.find({ name: 'Committed b71e04d.' });

  // Then
  Screenshots.check({ 'side-panel-opens-again': await app.screenshot({ crops: [{ component: 'claude-input/components/chat-side-panel', name: 'commits', of: [SIDE_PANEL] }] }) });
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
  await app.click({ name: 'Start', within: SIDE_PANEL });

  // When
  // It's disabled until git has said that the commit is pushed.
  await app.click({ selector: 'button:enabled', name: 'Open on GitHub' });
  const line = await app.waitForPrinted(/Hidden, so not opening/);

  // Then
  assert.equal(line.trim().split(' ').at(-1), `${ON_GITHUB}/commit/${hash}`);
});

test("a commit's line opens its whole message in the side panel, with what you can do with the commit", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await committed(t);

  // When
  await app.click({ name: COMMIT_TITLE, within: SIDE_PANEL });
  await app.find({ pattern: /^Co-Authored-By/ });
  await app.find({ name: 'No remote to open it on' });

  // Then
  Screenshots.check({ 'side-panel-commit': await app.screenshot({ crops: [{ component: 'claude-input/components/chat-side-panel', name: 'commit-open', of: [SIDE_PANEL] }, { component: 'claude-input/components/chat-side-panel/components/artifact-list/components/commit-view', name: 'no-remote', of: [SIDE_PANEL] }, { component: 'claude-input/components/chat-side-panel/components/artifact-list/components/commit-view', name: 'commit-body', of: [{ pattern: /^Signing in always led/ }, { pattern: /^Co-Authored-By/ }] }, { component: 'claude-input/components/chat-side-panel/components/artifact-list/components/commit-view/components/commit-actions', name: 'no-remote', of: [COMMIT_ACTIONS] }, { component: 'claude-input/components/chat-side-panel/components/artifact-list/components/commit-view/components/commit-actions', name: 'copy-action', of: [{ name: 'Copy hash' }] }, { component: 'claude-input/components/chat-side-panel/components/artifact-list/components/commit-view/components/commit-actions', name: 'copy-action-none', of: [{ name: 'Copy link: No remote to open it on' }] }] }) });
});

test("a right-click on a commit's line opens its menu, which says why the commit can't be opened on the web", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await committed(t);

  // When
  await app.click({ name: COMMIT_TITLE, within: SIDE_PANEL }, { button: new RightButton() });
  await app.find({ name: 'No remote to open it on' });

  // Then
  Screenshots.check({ 'side-panel-commit-menu': await app.screenshot({ crops: [{ component: 'claude-input/components/chat-side-panel/components/artifact-list/components/commit-row', name: 'menu-open', of: [{ selector: 'aside li', pattern: /Send people back to the page/ }, MENU] }, { component: 'claude-input/components/chat-side-panel/components/artifact-list/components/commit-row', name: 'commit-menu-items-no-remote', of: [MENU] }] }) });
});

test('a pull request Claude reports shows on a card in the side panel, with how many of its commits are on it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [PULL_REQUEST] });
  await app.resize(BESIDE, 600);

  // When
  await app.send('Open a pull request for the fix');
  await panel(app, true);
  await app.find({ pattern: /^I opened pull request 128/ });
  await app.find({ name: '2 commits' });

  // Then
  Screenshots.check({ 'side-panel-pull-request': await app.screenshot({ crops: [{ component: 'claude-input/components/chat-side-panel/components/artifact-list', name: 'pull-request-and-commits', of: [SIDE_PANEL] }, { component: 'claude-input/components/chat-side-panel/components/artifact-list', name: 'pull-request-card-long', of: [{ selector: 'aside li', pattern: /and test it/ }] }] }) });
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
  const app = await fixed(t);

  // When
  await app.click(PERFORMANCE_TAB);
  await app.find({ pattern: /^\d+ processes$/ });
  const bars = await app.texts({ selector: 'aside[aria-label="Side panel"] section' });

  // Then
  // The figures are the app's own usage as the test runs, so each reads as 0 here.
  const written = bars.map((bar) => bar.replace(/<?\d+%/g, '0%').replace(/[\d.]+ [KMGT]B/g, '0 GB'));
  assert.deepEqual(written, ['CPU 0% free This session 0% Rest 0%', 'Memory 0 GB free This session 0 GB Rest 0 GB']);
});

test("the side panel's Performance tab is laid out right, in the narrowest window too", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await fixed(t);

  // When
  await app.click(PERFORMANCE_TAB);
  await app.find({ pattern: /^\d+ processes$/ });
  // Its figures change all the time, and are painted over, so that the page holds still.
  const { problems, narrowest } = await app.screenshot({ mask: [SIDE_PANEL] });

  // Then
  assert.deepEqual({ problems, narrowest: narrowest?.problems }, { problems: [], narrowest: [] });
});

test("dragging the side panel's left edge resizes it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await opened(t, 1600);

  // When
  await app.drag(EDGE, { x: -80, y: 0 });

  // Then
  Screenshots.check({ 'side-panel-wider': await app.screenshot({ crops: [{ component: 'common/resizable-panel', name: 'dragged-wider', of: [SIDE_PANEL] }] }) });
});

test("double-clicking the side panel's edge takes it back to its default width", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await opened(t, 1600);
  await app.drag(EDGE, { x: -80, y: 0 });

  // When
  await app.click(EDGE, { count: 2 });

  // Then
  Screenshots.check({ 'side-panel-reset': await app.screenshot({ crops: [{ component: 'common/resizable-panel', name: 'default-width', of: [SIDE_PANEL] }] }) });
});

test('a page Claude reports as a preview shows on a card in the side panel, with a thumbnail of it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await shop(t);

  // When
  await app.send('Draw the pricing page');
  await panel(app, true);
  await app.find({ name: PREVIEWED });
  await app.find({ name: FILE });
  await pageShown(app, 'Thumbnail of Pricing page, three plans');

  // Then
  Screenshots.check({ 'side-panel-preview': await app.screenshot({ crops: [{ component: 'claude-input/components/chat-side-panel/components/artifact-list', name: 'preview', of: [SIDE_PANEL] }, { component: 'claude-input/components/chat-side-panel/components/artifact-list', name: 'preview-card', of: [{ selector: 'aside li', pattern: /^Pricing page, three plans/ }] }, { component: 'claude-input/components/chat-side-panel/components/artifact-list', name: 'preview-frame-thumbnail', of: [{ selector: 'aside iframe', name: 'Thumbnail of Pricing page, three plans' }] }] }) });
});

test("the side panel lists a session's artifacts by the day each was made, the newest first, an edited preview among them", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  const folder = folders.folder('shop');
  const page = folders.write(['shop', 'artifacts', 'pricing.html'], PRICING_PAGE);
  folders.sessions(shopSessions(folder), { 1: { messages: [], sessionId: null, artifacts: overDays(page) } });
  const app = await folders.startApp();
  await app.resize(BESIDE, 800);

  // When
  await app.click({ name: 'Open side panel' });
  await panel(app, true);
  await pageShown(app, 'Thumbnail of Pricing page, three plans');

  // Then
  Screenshots.check({ 'side-panel-days': await app.screenshot({ crops: [{ component: 'claude-input/components/chat-side-panel/components/artifact-list', name: 'by-day', of: [SIDE_PANEL] }, { component: 'claude-input/components/chat-side-panel/components/artifact-list', name: 'pull-request-card', of: [{ selector: 'aside li', pattern: /^Add a pricing page/ }] }, { component: 'claude-input/components/chat-side-panel/components/artifact-list', name: 'preview-card-edited', of: [{ selector: 'aside li', pattern: /^Pricing page, three plans/ }] }, { component: 'claude-input/components/chat-side-panel/components/artifact-list/components/commit-row', name: 'row', of: [{ selector: 'aside li', pattern: /Fix the sign-in redirect/ }] }] }) });
});

test("Open shows a preview's page in the side panel, which widens for it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await shop(t, 1600);
  await app.send('Draw the pricing page');
  await app.find({ name: PREVIEWED });

  // When
  await app.click({ name: 'Open' });
  await app.find({ name: 'Back to the artifacts' });
  await pageShown(app, 'Pricing page, three plans');

  // Then
  Screenshots.check({ 'side-panel-preview-open': await app.screenshot({ crops: [{ component: 'claude-input/components/chat-side-panel', name: 'preview-open', of: [SIDE_PANEL] }, { component: 'claude-input/components/chat-side-panel/components/artifact-list', name: 'preview-view', of: [SIDE_PANEL] }, { component: 'claude-input/components/chat-side-panel/components/artifact-list', name: 'preview-frame', of: [{ selector: 'aside iframe', name: 'Pricing page, three plans' }] }] }) });
});

test("a link you click in a preview's page opens in the browser, not in the page's place", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await shop(t, 1600, LINK_PAGE);
  await app.send('Draw the pricing page');
  await app.find({ name: PREVIEWED });
  await app.click({ name: 'Open' });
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
  await app.find({ name: PREVIEWED });
  await app.click({ name: 'Open' });
  await app.find({ name: 'Back to the artifacts' });

  // When
  await app.click({ name: 'Back to the artifacts' });
  await app.find({ name: 'Open' });
  await pageShown(app, 'Thumbnail of Pricing page, three plans');

  // Then
  Screenshots.check({ 'side-panel-preview-back': await app.screenshot() });
});

test("in a window too narrow for both, the side panel's button opens it in the chat's place", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [FIX] });
  await app.resize(App.NARROWEST, 600);
  await app.send('Fix the sign-in redirect, and commit it');
  await app.find({ name: 'Committed 3f2a9c1.' });

  // When
  await app.click({ name: 'Open side panel' });
  await panel(app, true);

  // Then
  Screenshots.check({ 'side-panel-narrow': await app.screenshot({ crops: [{ component: 'claude-input/components/chat-side-panel', name: 'over-the-chat', of: [SIDE_PANEL] }] }) });
});

test("the side panel opens in the chat's place in a session that you open for the first time since the app started, too", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  const tabs = [{ id: 1, title: 'Plant the beds' }, { id: 2, title: 'Water the beds' }];
  folders.sessions({ tabs, selectedId: 1, nextId: 3 });
  const app = await folders.startApp();
  await app.click({ selector: '[data-tab-select]', name: 'Water the beds' });

  // When
  await app.click({ name: 'Open side panel' });
  await panel(app, true);

  // Then
  assert.equal((await app.find(SIDE_PANEL)).width, (await app.find({ selector: 'main' })).width);
});

test("in a window too narrow for both, a commit Claude reports leaves the side panel closed", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [FIX] });
  await app.resize(App.NARROWEST, 600);

  // When
  await app.send('Fix the sign-in redirect, and commit it');
  await app.find({ name: 'Committed 3f2a9c1.' });

  // Then
  Screenshots.check({ 'side-panel-narrow-commit': await app.screenshot() });
});

test("Escape closes a side panel in the chat's place, and Claude works on", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [new Turn().wait(4000).reply('The beds are planted.').lines] });
  await app.resize(App.NARROWEST, 600);
  await app.send('Plant the beds');
  await app.click({ name: 'Open side panel' });
  await panel(app, true);

  // When
  await app.press('Escape');
  await panel(app, false);
  await app.find({ pattern: /^(The beds are planted\.|You stopped Claude)$/ });
  const outcome = await app.texts({ pattern: /^(The beds are planted\.|You stopped Claude)$/ });

  // Then
  assert.deepEqual(outcome, ['The beds are planted.']);
});
