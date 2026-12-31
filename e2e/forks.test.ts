// Forking a session at a reply, into a git worktree of its own in a git repository, and
// rolling a conversation back to before a message (see app/ui/src/components/claude-input/
// components/message-list/components/turn/components/reply-actions/ and
// app/ui/src/components/sidebar/).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// The centre panel beside the sidebar, with the chat or the page in its place.
const CENTRE_PANEL = { selector: 'main' };

// The sidebar, all of it.
const SIDEBAR = { selector: 'nav[aria-label="Sidebar"]' };

// The sidebar's Sessions section, its heading and its sessions.
const SESSIONS_SECTION = { selector: 'section[aria-label="Sessions"]' };

// The dialog that's open, the first of them when one is over another.
const DIALOG = { selector: '[role="dialog"]' };

// The sidebar's Projects section, its heading, its projects and their sessions.
const PROJECTS_SECTION = { selector: 'section[aria-label="Projects"]' };

// A session's row in the sidebar, by its title, which the time since its last message,
// such as "now", follows once it has one.
function sessionRow(title: string) {
  return { selector: '[data-tab-row]', pattern: new RegExp(`^${title}( |$)`) };
}

// The effort picker in the text box's row of tools.
const EFFORT_PICKER = { selector: 'button', pattern: /^Effort: / };

// The buttons under the last reply.
const FORK = { pattern: /^Fork this session/, nth: -1 };
const ROLL_BACK = { name: 'Roll back to here', nth: -1 };

// What the project's folder holds.
const NOTES = 'The community garden opened in April.\n';

// An app with a project, Garden, a git repository, holding a session whose message has
// had Claude's reply, and the project's folder.
async function answered(t: TestContext) {
  const folders = AppFolders.make(t);
  const folder = folders.repository('garden', { 'notes.txt': NOTES });
  return { app: await answeredIn(folders, folder), folder };
}

// An app started in folders with a project, Garden, in folder, holding a session whose
// message has had Claude's reply. A fork's claude starts its turns afresh, so every message
// gets the one reply.
async function answeredIn(folders: AppFolders, folder: string) {
  folders.sessions({ tabs: [{ id: 1, title: 'Session 1', projectId: 1 }], selectedId: 1, nextId: 2, projects: [{ id: 1, name: 'Garden', path: folder, open: true }], nextProjectId: 2 });
  const app = await folders.startApp({ claude: [new Turn().thinking().reply('Done.').lines] });
  await app.send('Water the beds');
  await app.find({ pattern: /^Worked for \d+s$/ });
  return app;
}

// The same, forked at the reply, with the fork open.
async function forked(t: TestContext) {
  const { app, folder } = await answered(t);
  await app.click(FORK);
  await app.find(sessionRow('Fork of Water the beds'));
  return { app, folder };
}

test('Fork opens a new session right under this one, named for it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await answered(t);

  // When
  await app.click(FORK);
  await app.find(sessionRow('Fork of Water the beds'));

  // Then
  Screenshots.check({ 'forks-forked': await app.screenshot({ crops: [{ component: '', name: 'centre-panel-chat', of: [CENTRE_PANEL] }, { component: 'sidebar', name: 'project-open', of: [SIDEBAR] }, { component: 'sidebar/components/sessions-section', name: 'empty', of: [SESSIONS_SECTION] }, { component: 'sidebar/components/projects-section', name: 'project-open', of: [PROJECTS_SECTION] }, { component: 'sidebar/components/projects-section/components/project-item', name: 'open', of: [{ selector: 'div:has(> [data-project-row])', pattern: /^Garden/ }] }] }) });
});

test("a fork works in a git worktree of its own, in the repository's .claude/worktrees", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, folder } = await answered(t);

  // When
  await app.click(FORK);
  await app.find(sessionRow('Fork of Water the beds'));

  // Then
  assert.equal(fs.existsSync(path.join(folder, '.claude', 'worktrees', 'fork-1', 'notes.txt')), true);
});

test("a fork of a session whose folder isn't in a git repository opens without a worktree", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  const folder = path.dirname(folders.write(['garden', 'notes.txt'], NOTES));
  const app = await answeredIn(folders, folder);

  // When
  await app.click(FORK);
  await app.find(sessionRow('Fork of Water the beds'));

  // Then
  assert.equal(fs.existsSync(path.join(folder, '.claude', 'worktrees')), false);
});

test("a fork's first message carries on the conversation from where it was forked", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await forked(t);

  // When
  await app.send('And the herbs?');
  await app.waitForCount({ pattern: /^Worked for \d+s$/ }, 2);

  // Then
  Screenshots.check({ 'forks-carried-on': await app.screenshot() });
});

test("a fork goes on at the effort level picked in the session it's forked from", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await answered(t);
  await app.click(EFFORT_PICKER);
  await app.click({ selector: '[role="menuitemradio"]', pattern: /^High/ });
  await app.find({ name: 'Effort: High' });

  // When
  await app.click(FORK);
  await app.find(sessionRow('Fork of Water the beds'));

  // Then
  Screenshots.check({ 'forks-effort': await app.screenshot() });
});

test("deleting a fork asks first, saying its worktree goes too", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await forked(t);
  await app.hover(sessionRow('Fork of Water the beds'));

  // When
  await app.click({ name: 'Delete session', within: sessionRow('Fork of Water the beds') });
  await app.find({ name: 'Are you sure you want to delete this session?' });

  // Then
  Screenshots.check({ 'forks-delete-asks': await app.screenshot({ crops: [{ component: 'sidebar/components/session-list/components/sidebar-tab', name: 'delete-fork-asks', of: [DIALOG] }] }) });
});

test('deleting a fork removes its worktree', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, folder } = await forked(t);
  const worktree = path.join(folder, '.claude', 'worktrees', 'fork-1');
  await app.hover(sessionRow('Fork of Water the beds'));
  await app.click({ name: 'Delete session', within: sessionRow('Fork of Water the beds') });

  // When
  await app.click({ selector: 'button', name: 'Delete' });
  await app.waitUntilGone(sessionRow('Fork of Water the beds'));
  // git removes the worktree once the session has gone.
  await waitUntil(() => !fs.existsSync(worktree));

  // Then
  assert.equal(fs.existsSync(worktree), false);
});

test('Roll back asks first, in a dialog that lists the files it restores', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await answered(t);

  // When
  await app.click(ROLL_BACK);
  await app.find({ name: 'Roll back to this point?' });

  // Then
  Screenshots.check({ 'forks-rollback-asks': await app.screenshot({ crops: [{ component: 'claude-input', name: 'rollback-dialog-files-unrestorable', of: [{ selector: '[role="dialog"], [role="alertdialog"]' }] }] }) });
});

test("Roll back in the dialog takes the conversation back to before the reply's message", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await answered(t);
  await app.click(ROLL_BACK);
  await app.find({ name: 'Roll back to this point?' });

  // When
  await app.click({ selector: 'button', name: 'Roll back' });
  await app.waitUntilGone({ name: 'Done.' });

  // Then
  Screenshots.check({ 'forks-rolled-back': await app.screenshot() });
});

// Waits until done says so, checking every tenth of a second, for up to a minute, after
// which the test's check says what didn't come.
async function waitUntil(done: () => boolean) {
  const deadline = Date.now() + 60_000;
  while (!done() && Date.now() < deadline) await new Promise((resolve) => setTimeout(resolve, 100));
}
