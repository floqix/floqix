// The projects in the sidebar: New project, which adds one with an empty session, a
// project's menu, which renames and deletes it, its + and chevron, and how it shows the
// sessions in it that are unread (see ui/src/components/sidebar/components/
// projects-section/ and the notes in its folders); and its settings, which its menu opens,
// with the limit on its concurrent sessions, which only a project in a container or on an SSH
// host can have (see ui/src/components/project-settings-dialog/).
import { test, type TestContext } from 'node:test';
import type { App } from './lib/app/app.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// The project's folder in its settings, an absolute path, which differs from one run to the
// next.
const FOLDER = { selector: '[role="dialog"] p', name: /garden$/ };

// A session's row in the sidebar, by its title, which the time since its last message,
// such as "now", follows once it has one.
function sessionRow(title: string) {
  return { selector: '[data-tab-row]', name: new RegExp(`^${title}( |$)`) };
}

// An app with a project, Garden, holding one session, Session 1, which is open.
async function garden(t: TestContext) {
  const folders = AppFolders.make(t);
  const folder = folders.repository('garden', { 'notes.txt': 'The community garden opened in April.\n' });
  folders.sessions({ tabs: [{ id: 1, title: 'Session 1', projectId: 1 }], selectedId: 1, nextId: 2, projects: [{ id: 1, name: 'Garden', path: folder, open: true }], nextProjectId: 2 });
  const app = await folders.startApp({ claude: [new Turn().thinking().reply('The beds are watered.').lines] });
  return { app, folders };
}

// The same with Garden in a container, on a mock host that's ready from the start.
async function gardenInContainer(t: TestContext) {
  const folders = AppFolders.make(t);
  folders.sessions({
    tabs: [{ id: 1, title: 'Session 1', projectId: 1 }],
    selectedId: 1,
    nextId: 2,
    projects: [{ id: 1, name: 'Garden', path: '/workspace/garden', open: true, hostId: 1 }],
    nextProjectId: 2,
    hosts: [{ id: 1, name: 'build-box', address: 'build-box', reach: 'claude@build-box:2222' }],
    nextHostId: 2,
  });
  const app = await folders.startApp({ args: ['--mock-hosts', '--mock-hosts-ready'] });
  // The container's own row goes once the app has connected to it.
  await app.find({ name: /^Toggle Garden/ });
  await app.waitUntilGone({ selector: '[data-host-row]' });
  return app;
}

// Opens the menu of app's project Garden.
async function openGardenMenu(app: App) {
  await app.hover({ name: /^Toggle Garden/ });
  await app.click('Project actions for Garden');
}

// Opens the settings of app's project Garden, from its menu.
async function openGardenSettings(app: App) {
  await openGardenMenu(app);
  await app.click({ selector: '[role="menuitem"]', name: /^Project settings/ });
  await app.find({ selector: '[role="dialog"]', name: /^Project settings/ });
}

test("the Projects heading's + opens New project on the project's name and folder, while there's nowhere to run it but the local machine", { timeout: TIMEOUT }, async (t) => {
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

test("a project's menu offers Rename, Project settings and Delete project", { timeout: TIMEOUT }, async (t) => {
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

test("Project settings in a project's menu opens its settings, with Advanced collapsed", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);

  // When
  await openGardenSettings(app);

  // Then
  Screenshots.check({ 'projects-settings': await app.screenshot({ mask: [FOLDER] }) });
});

test("the limit on concurrent sessions is disabled for a project on the local machine, and pointing at its badge says why", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);
  await openGardenSettings(app);
  await app.click('Advanced');

  // When
  await app.hover('Containers and hosts only');
  await app.find(/^Only for projects in a container or on an SSH host/);

  // Then
  Screenshots.check({ 'projects-settings-local': await app.screenshot({ mask: [FOLDER], pointing: true }) });
});

test("Advanced in the settings of a project in a container has the limit on its concurrent sessions, which typing a number sets", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenInContainer(t);
  await openGardenSettings(app);
  await app.click('Advanced');

  // When
  await app.click('Max concurrent sessions');
  await app.type('2');

  // Then
  Screenshots.check({ 'projects-settings-limit': await app.screenshot() });
});

test("once it's saved, a project's limit shows beside Advanced in its settings", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenInContainer(t);
  await openGardenSettings(app);
  await app.click('Advanced');
  await app.click('Max concurrent sessions');
  await app.type('2');
  await app.click('Save');
  await app.waitUntilGone({ selector: '[role="dialog"]' });

  // When
  await openGardenSettings(app);
  await app.find('Max 2 concurrent sessions');

  // Then
  Screenshots.check({ 'projects-settings-limited': await app.screenshot() });
});

test("Save asks for the limit's number when there's none", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenInContainer(t);
  await openGardenSettings(app);
  await app.click('Advanced');
  await app.click('Max concurrent sessions');
  await app.press('Backspace');

  // When
  await app.click('Save');
  await app.find('Enter a number, 1 or more.');

  // Then
  Screenshots.check({ 'projects-settings-no-number': await app.screenshot() });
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

test('Delete in the dialog deletes the project, and the sessions in it', { timeout: TIMEOUT }, async (t) => {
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
  await app.find(sessionRow('Session 2'));

  // Then
  Screenshots.check({ 'projects-new-session': await app.screenshot() });
});

test("a project's chevron folds its sessions away", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);

  // When
  await app.click({ name: 'Toggle Garden sessions' });
  await app.waitUntilGone(sessionRow('Session 1'));

  // Then
  Screenshots.check({ 'projects-folded': await app.screenshot() });
});

test("a project folded away shows how many of its sessions are unread, in its name's bold", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);
  await app.send('Water the beds');
  // As the text box slides down after the chat's first message, which another tab would
  // leave partway.
  await app.waitUntilStill('Prompt');
  await app.click('New session');
  await app.find({ name: 'Toggle Garden sessions, 1 unread' });

  // When
  await app.click({ name: 'Toggle Garden sessions, 1 unread' });
  await app.waitUntilGone(sessionRow('Water the beds'));

  // Then
  Screenshots.check({ 'projects-unread': await app.screenshot() });
});
