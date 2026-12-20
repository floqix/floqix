// The projects in the sidebar: New project, which adds one with an empty session, a
// project's menu, which renames and deletes it, its + and chevron, and how it shows the
// sessions in it that are unread (see ui/src/components/sidebar/components/
// projects-section/ and the notes in its folders).
import { test, type TestContext } from 'node:test';
import type { App } from './lib/app.ts';
import { AppFolders } from './lib/appFolders.ts';
import { Screenshots } from './lib/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// A session's row in the sidebar, by its title, which the time since its last message,
// such as "now", follows once it has one.
function sessionRow(title: string) {
  return { selector: '[data-tab-row]', name: new RegExp(`^${title}( |$)`) };
}

// An app with a project, Garden, holding one session, Tab 1, which is open.
async function garden(t: TestContext) {
  const folders = AppFolders.make(t);
  const folder = folders.repository('garden', { 'notes.txt': 'The community garden opened in April.\n' });
  folders.sessions({ tabs: [{ id: 1, title: 'Tab 1', projectId: 1 }], selectedId: 1, nextId: 2, projects: [{ id: 1, name: 'Garden', path: folder, open: true }], nextProjectId: 2 });
  const app = await folders.startApp({ claude: [new Turn().thinking().reply('The beds are watered.').lines] });
  return { app, folders };
}

// Opens the menu of app's project Garden.
async function openGardenMenu(app: App) {
  await app.hover({ name: 'Toggle Garden sessions' });
  await app.click('Project actions for Garden');
}

test("the Projects heading's + opens New project, for the project's machine, name and folder", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();

  // When
  await app.click('New project');
  await app.find('Create project');

  // Then
  Screenshots.check({ 'projects-new': await app.screenshot() });
});

test('New project says so when no folder is at the path typed in', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.click('New project');
  await app.click('My project');
  await app.type('Garden');
  await app.press('Tab');
  await app.type('/no-such-folder');

  // When
  await app.click({ selector: 'button', name: 'Create project' });
  await app.find("There's no folder at that path.");

  // Then
  Screenshots.check({ 'projects-no-folder': await app.screenshot() });
});

test('Create project adds the project, with an empty session in it, ready for a message', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  const folder = folders.repository('garden', { 'notes.txt': 'The community garden opened in April.\n' });
  const app = await folders.startApp();
  await app.click('New project');
  await app.click('My project');
  await app.type('Garden');
  await app.press('Tab');
  await app.type(folder);

  // When
  await app.click({ selector: 'button', name: 'Create project' });
  await app.find({ name: 'Toggle Garden sessions' });

  // Then
  Screenshots.check({ 'projects-created': await app.screenshot() });
});

test("a project's menu offers Rename and Delete project", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);

  // When
  await openGardenMenu(app);
  await app.find({ selector: '[role="menuitem"]', name: /^Delete project/ });

  // Then
  Screenshots.check({ 'projects-menu': await app.screenshot({ pointing: true }) });
});

test("Rename in a project's menu renames it in place", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);
  await openGardenMenu(app);
  await app.click({ selector: '[role="menuitem"]', name: /^Rename/ });
  await app.find({ selector: 'input' });
  await app.type('Allotment');

  // When
  await app.press('Enter');
  await app.find({ name: 'Toggle Allotment sessions' });

  // Then
  Screenshots.check({ 'projects-renamed': await app.screenshot() });
});

test('deleting a project asks first', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);
  await openGardenMenu(app);

  // When
  await app.click({ selector: '[role="menuitem"]', name: /^Delete project/ });
  await app.find('Are you sure you want to delete this project?');

  // Then
  Screenshots.check({ 'projects-delete-asks': await app.screenshot() });
});

test('Delete in the popup deletes the project, and the sessions in it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);
  await openGardenMenu(app);
  await app.click({ selector: '[role="menuitem"]', name: /^Delete project/ });

  // When
  await app.click({ selector: 'button', name: 'Delete' });
  await app.waitUntilGone({ name: 'Toggle Garden sessions' });

  // Then
  Screenshots.check({ 'projects-deleted': await app.screenshot() });
});

test("a project's + opens a new session in it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);
  await app.hover({ name: 'Toggle Garden sessions' });

  // When
  await app.click('New session in Garden');
  await app.find(sessionRow('Tab 2'));

  // Then
  Screenshots.check({ 'projects-new-session': await app.screenshot() });
});

test("a project's chevron folds its sessions away", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);

  // When
  await app.click({ name: 'Toggle Garden sessions' });
  await app.waitUntilGone(sessionRow('Tab 1'));

  // Then
  Screenshots.check({ 'projects-folded': await app.screenshot() });
});

test("a project folded away shows how many of its sessions are unread, in its name's bold", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);
  await app.send('Water the beds');
  await app.until(
    'the text box to stop moving',
    `new Promise((resolve) => {
      const box = document.querySelector('textarea[aria-label="Prompt"]');
      const top = box.getBoundingClientRect().top;
      setTimeout(() => resolve(box.getBoundingClientRect().top === top), 500);
    })`,
  );
  await app.click('New tab');
  await app.find({ name: 'Toggle Garden sessions, 1 unread' });

  // When
  await app.click({ name: 'Toggle Garden sessions, 1 unread' });
  await app.waitUntilGone(sessionRow('Water the beds'));

  // Then
  Screenshots.check({ 'projects-unread': await app.screenshot() });
});
