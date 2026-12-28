// The Projects page, which All projects opens from the sidebar: every project in a table, with
// the host it's on, its folder and when you were last in it, which you can sort and search, and
// the + and ⋮ at the end of each row (see app/ui/src/components/projects-page/).
// The page is a feature in development, off until it's turned on in Settings' In development tab,
// which each of these tests does, as a user would (see FeaturesInDevelopment in
// app/ui/src/services/features-in-development/).
// The projects' folders are made up, the same in every run, so none has to be masked, and each
// was last used hours or days before the tests' clock (see App.NOW), so that what a row says of it
// doesn't change while a test runs. The hosts are mocks (--mock-hosts).
import { test, type TestContext } from 'node:test';
import { App } from './lib/app/app.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { HeldEvents } from './lib/heldEvents.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';

const TIMEOUT = 300_000;

// The centre panel beside the sidebar, with the chat or the page in its place.
const CENTRE_PANEL = { selector: 'main' };

// The sidebar, all of it.
const SIDEBAR = { selector: 'nav[aria-label="Sidebar"]' };

// The sidebar's Projects section, its heading, its projects and their sessions.
const PROJECTS_SECTION = { selector: 'section[aria-label="Projects"]' };

// The menu that is open, such as a project's ⋮ menu.
const MENU = { selector: '[role="menu"]' };

// The centre panel, with the page or chat in it and any banner over it.
const MAIN = { selector: 'main' };

// Settings' In development tab.
const IN_DEVELOPMENT_TAB = { selector: 'section', name: 'In development' };

// The sidebar's row that opens the page, and the page itself, as the sidebar's rows have buttons
// with the same names as the page's.
const ALL_PROJECTS = { selector: 'nav button', name: 'All projects' };
const PAGE = { selector: 'main section', name: 'Projects' };

// The page's heading, with the search and New project.
const PAGE_HEADER = { selector: 'header', within: PAGE };

// The table of projects, with its column headers.
const TABLE = { selector: 'table', within: PAGE };

// The page's search, before it's opened.
const SEARCH = { selector: 'button', name: 'Search projects' };

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

// Projects on the local machine, in the order they were added.
const LOCAL_PROJECTS = [
  { id: 1, name: 'Seed catalogue', path: '/home/gardener/seed-catalogue', open: false },
  { id: 2, name: 'Allotment', path: '/home/gardener/plots/allotment', open: false },
  { id: 3, name: 'Orchard', path: '/home/gardener/plots/orchard', open: false },
];

// Two more, one in a container that the app can't reach, as none added before a mock started
// can be, and one on an SSH host added before Add a host set hosts up, which has yet to be.
const HOST_PROJECTS = [
  { id: 4, name: 'Greenhouse', path: '/workspace', open: false, hostId: 1 },
  { id: 5, name: 'Weather station', path: '/home/gardener/weather-station', open: false, hostId: 2 },
];
const HOSTS = [
  { id: 1, name: 'build-box', address: 'build-box', reach: 'claude@build-box:2222 ssh-ed25519 AAAA' },
  { id: 2, name: 'shed', address: 'shed', linux: { user: 'me', port: 22 } },
];

// Two with long names, one of them in a container with a long name.
const LONG_NAMED = [
  { id: 6, name: 'Community garden watering rota', path: '/home/gardener/community/watering-rota', open: false },
  { id: 7, name: 'Greenhouse temperature and humidity log', path: '/workspace', open: false, hostId: 3 },
];
const LONG_NAMED_HOST = { id: 3, name: 'potting-shed-by-the-canal', address: 'potting-shed-by-the-canal', reach: 'claude@potting-shed-by-the-canal:2222 ssh-ed25519 AAAA' };

// The sessions the app opens with: Session 1, which is open, in no project, and one in each
// project but Weather station, with how long before the tests' clock you last sent a message in it.
const SESSIONS = [
  { id: 1, title: 'Session 1' },
  { id: 2, title: 'Sort the seeds by season', projectId: 1, renamed: true, lastMessageAt: App.NOW - 12 * DAY },
  { id: 3, title: 'Plan the raised beds', projectId: 2, renamed: true, lastMessageAt: App.NOW - 3 * DAY },
  { id: 4, title: 'Order two pear trees', projectId: 3, renamed: true, lastMessageAt: App.NOW - 2 * HOUR },
  { id: 5, title: 'Chart the temperature', projectId: 4, renamed: true, lastMessageAt: App.NOW - 5 * HOUR },
  { id: 6, title: 'Draw up the rota', projectId: 6, renamed: true, lastMessageAt: App.NOW - 4 * HOUR },
  { id: 7, title: 'Log the humidity too', projectId: 7, renamed: true, lastMessageAt: App.NOW - 6 * DAY },
];

// An app with projects, on hosts, with those of SESSIONS that are in them or in none, on the
// Projects page, which it turns on first.
async function onProjectsPage(t: TestContext, projects: { id: number }[], hosts: object[] = []) {
  const folders = AppFolders.make(t);
  const tabs = SESSIONS.filter(({ projectId }) => projectId === undefined || projects.some(({ id }) => id === projectId));
  folders.sessions({ tabs, selectedId: 1, nextId: 8, projects, nextProjectId: 8, hosts, nextHostId: 4 });
  const app = await folders.startApp({ args: new HeldEvents(folders, []).args });
  await turnOnProjectsPage(app);
  await app.click(ALL_PROJECTS);
  await app.find({ selector: 'h1', name: 'Projects' });
  return app;
}

// Turns on Projects page in Settings' In development tab, in app.
async function turnOnProjectsPage(app: App) {
  await app.click({ selector: 'button', name: 'Settings' });
  await app.click({ selector: 'button', name: 'In development' });
  await app.click({ selector: '[role="switch"]', name: 'Projects page' });
  await app.find({ selector: '[role="switch"][aria-checked="true"]', name: 'Projects page' });
}

// A project's row in the page's table, by its name.
function projectRow(name: string) {
  return { selector: 'tbody tr', pattern: new RegExp(`^${name}`), within: PAGE };
}

// A column's name in its header, which sorts the table by it.
function columnHeader(name: string) {
  return { selector: 'th button', name, within: PAGE };
}

// Opens the page's search, and types words into it.
async function searchFor(app: App, words: string) {
  await app.click(SEARCH);
  await app.waitForFocus({ selector: 'input', name: 'Search projects' });
  await app.type(words);
}

// Opens the menu of the project named name, from the ⋮ in its row on the page.
async function openMenu(app: App, name: string) {
  await app.click({ selector: 'button', name: `Project actions for ${name}`, within: PAGE });
  await app.find({ selector: '[role="menuitem"]', pattern: /^Delete project/ });
}

// Turns the name of the project named name into a field, from its menu.
async function startRenaming(app: App, name: string) {
  await openMenu(app, name);
  await app.click({ selector: '[role="menuitem"]', pattern: /^Rename/ });
  await app.waitForFocus({ selector: 'input', within: PAGE });
}

test("a feature in development is off until you turn it on in Settings' In development tab", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.click({ selector: 'button', name: 'Settings' });

  // When
  await app.click({ selector: 'button', name: 'In development' });
  await app.find({ selector: '[role="switch"][aria-checked="false"]', name: 'Projects page' });

  // Then
  Screenshots.check({ 'projects-page-turned-off': await app.screenshot({ crops: [{ component: 'common', name: 'switch-off', of: [{ selector: '[role="switch"]', name: 'Projects page' }] }, { component: 'settings-page/components/in-development-tab', name: 'projects-page-off', of: [IN_DEVELOPMENT_TAB] }] }) });
});

test("Projects page, in Settings' In development tab, shows All projects in the sidebar", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();

  // When
  await turnOnProjectsPage(app);
  await app.find(ALL_PROJECTS);

  // Then
  Screenshots.check({ 'projects-page-turned-on': await app.screenshot({ crops: [{ component: 'common', name: 'switch-on', of: [{ selector: '[role="switch"]', name: 'Projects page' }] }, { component: 'settings-page', name: 'in-development-tab', of: [MAIN] }, { component: 'settings-page/components/in-development-tab', name: 'projects-page-on', of: [IN_DEVELOPMENT_TAB] }, { component: 'sidebar', name: 'all-projects-row', of: [ALL_PROJECTS] }] }) });
});

test("All projects opens a page with a row to each project, the one you were last in first, with its host, its folder and how long ago that was", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await onProjectsPage(t, [...LOCAL_PROJECTS, ...HOST_PROJECTS], HOSTS);

  // When
  // Wide enough for every column, as a narrower window has no room for Folder beside Host.
  await app.resize(1000, 600);
  await app.find({ name: 'Offline', within: PAGE });

  // Then
  Screenshots.check({ 'projects-page': await app.screenshot({ crops: [{ component: '', name: 'centre-panel-projects', of: [CENTRE_PANEL] }, { component: 'sidebar', name: 'projects-and-hosts', of: [SIDEBAR] }, { component: 'sidebar', name: 'all-projects-row-selected', of: [ALL_PROJECTS] }, { component: 'sidebar/components/projects-section', name: 'projects-and-hosts', of: [PROJECTS_SECTION] }, { component: 'sidebar/components/projects-section/components/project-item', name: 'name-cut-off-with-badge', of: [{ selector: 'div:has(> [data-project-row])', pattern: /^Greenhouse/ }] }, { component: 'sidebar/components/projects-section/components/host-row', name: 'not-set-up', of: [{ selector: '[data-host-row]', pattern: /^shed/ }] }, { component: 'projects-page', name: 'with-hosts', of: [PAGE_HEADER, TABLE] }, { component: 'projects-page', name: 'project-table-row-on-host', of: [projectRow('Greenhouse')] }, { component: 'projects-page', name: 'host-name-offline', of: [{ selector: 'td', name: 'build-box Offline', within: PAGE }] }, { component: 'projects-page', name: 'last-active-never', of: [{ selector: 'td', name: '–', within: PAGE }] }] }) });
});

test('while every project is on the local machine, the table has no Host column', { timeout: TIMEOUT }, async (t) => {
  // Given
  const projects = LOCAL_PROJECTS;

  // When
  const app = await onProjectsPage(t, projects);
  await app.find(projectRow('Seed catalogue'));

  // Then
  Screenshots.check({ 'projects-page-local': await app.screenshot({ crops: [{ component: 'projects-page', name: 'local-only', of: [PAGE_HEADER, TABLE] }, { component: 'project-actions', name: 'in-table', of: [{ selector: 'span:has(> [aria-label="New session in Orchard"])', within: PAGE }] }, { component: 'common', name: 'sort-button-descending', of: [{ selector: 'thead', within: PAGE }] }] }) });
});

test("in the narrowest window, a long name goes onto a second line, and a host's status under its name", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await onProjectsPage(t, [...LOCAL_PROJECTS, ...HOST_PROJECTS, ...LONG_NAMED], [...HOSTS, LONG_NAMED_HOST]);

  // When
  await app.resize(App.NARROWEST, 600);
  await app.find({ name: 'Offline', within: projectRow('Greenhouse temperature') });

  // Then
  Screenshots.check({ 'projects-page-narrow': await app.screenshot({ crops: [{ component: 'projects-page', name: 'narrowest', of: [PAGE_HEADER, TABLE] }, { component: 'projects-page', name: 'project-table-row-narrow', of: [projectRow('Greenhouse temperature')] }, { component: 'projects-page', name: 'host-name-status-under', of: [{ selector: 'td', name: 'potting-shed-by-the-canal Offline', within: PAGE }] }] }) });
});

test('a click on a column header sorts the projects by it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await onProjectsPage(t, LOCAL_PROJECTS);

  // When
  await app.click(columnHeader('Name'));
  await app.find({ selector: 'th[aria-sort="ascending"]', name: 'Name' });

  // Then
  Screenshots.check({ 'projects-page-sorted': await app.screenshot({ crops: [{ component: 'projects-page', name: 'sorted-by-name', of: [PAGE_HEADER, TABLE] }, { component: 'common', name: 'sort-button-ascending', of: [{ selector: 'thead', within: PAGE }] }, { component: 'common', name: 'toolbar-search-closed', of: [SEARCH] }] }) });
});

test("the search finds a project by its host's name", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await onProjectsPage(t, [...LOCAL_PROJECTS, ...HOST_PROJECTS], HOSTS);

  // When
  await searchFor(app, 'build');
  await app.waitUntilGone(projectRow('Orchard'));
  await app.find({ name: 'Offline', within: PAGE });

  // Then
  Screenshots.check({ 'projects-page-search': await app.screenshot({ crops: [{ component: 'projects-page', name: 'searched', of: [PAGE_HEADER, TABLE] }, { component: 'common', name: 'toolbar-search-open', of: [{ selector: 'input', name: 'Search projects' }] }] }) });
});

test('a search that finds nothing says so, and offers to clear it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await onProjectsPage(t, LOCAL_PROJECTS);

  // When
  await searchFor(app, 'compost');
  await app.find({ name: 'No projects match.' });

  // Then
  Screenshots.check({ 'projects-page-no-match': await app.screenshot({ crops: [{ component: 'projects-page', name: 'no-match', of: [PAGE_HEADER, TABLE, { selector: 'div', pattern: /^No projects match/, within: PAGE }] }] }) });
});

test('going back to the page from a session finds it sorted and searched as you left it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await onProjectsPage(t, LOCAL_PROJECTS);
  await app.click(columnHeader('Name'));
  await searchFor(app, 'plots');
  await app.waitUntilGone(projectRow('Seed catalogue'));
  await app.click({ selector: '[data-tab-row]', name: 'Session 1' });
  await app.waitUntilGone(PAGE);

  // When
  await app.click(ALL_PROJECTS);
  await app.find(projectRow('Allotment'));

  // Then
  Screenshots.check({ 'projects-page-kept': await app.screenshot() });
});

test("the + in a project's row starts a session in it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await onProjectsPage(t, LOCAL_PROJECTS);

  // When
  await app.click({ selector: 'button', name: 'New session in Allotment', within: PAGE });
  await app.waitForFocus({ name: 'Prompt' });

  // Then
  Screenshots.check({ 'projects-page-new-session': await app.screenshot() });
});

test("the ⋮ in a project's row opens the menu it has in the sidebar, under it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await onProjectsPage(t, LOCAL_PROJECTS);

  // When
  await openMenu(app, 'Allotment');

  // Then
  Screenshots.check({ 'projects-page-menu': await app.screenshot({ pointing: true, crops: [{ component: 'projects-page', name: 'row-menu-open', of: [PAGE_HEADER, TABLE, MENU] }, { component: 'project-actions', name: 'menu-open-in-table', of: [{ selector: 'span:has(> [aria-label="New session in Allotment"])', within: PAGE }, MENU] }] }) });
});

test('Rename in that menu turns the name in the row into a field', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await onProjectsPage(t, LOCAL_PROJECTS);

  // When
  await startRenaming(app, 'Allotment');

  // Then
  Screenshots.check({ 'projects-page-renaming': await app.screenshot({ crops: [{ component: 'projects-page', name: 'renaming', of: [PAGE_HEADER, TABLE] }, { component: 'projects-page', name: 'project-table-row-renaming', of: [{ selector: 'tbody tr:has(input)', within: PAGE }] }, { component: 'common', name: 'rename-field', of: [{ selector: 'input', name: 'Rename Allotment', within: PAGE }] }] }) });
});

test('Enter in the field renames the project, on the page and in the sidebar', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await onProjectsPage(t, LOCAL_PROJECTS);
  await startRenaming(app, 'Allotment');
  await app.type('Vegetable plot');

  // When
  await app.press('Enter');
  await app.find(projectRow('Vegetable plot'));
  await app.find({ name: 'Toggle Vegetable plot sessions' });

  // Then
  Screenshots.check({ 'projects-page-renamed': await app.screenshot() });
});

test('Delete project in that menu, once you confirm it, takes the project off the page and out of the sidebar', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await onProjectsPage(t, LOCAL_PROJECTS);
  await openMenu(app, 'Allotment');
  await app.click({ selector: '[role="menuitem"]', pattern: /^Delete project/ });

  // When
  await app.click({ selector: '[role="dialog"] button', name: 'Delete' });
  await app.waitUntilGone(projectRow('Allotment'));
  await app.waitUntilGone({ name: 'Toggle Allotment sessions' });

  // Then
  Screenshots.check({ 'projects-page-deleted': await app.screenshot() });
});

test('with no projects yet, the page says what one is', { timeout: TIMEOUT }, async (t) => {
  // Given
  const projects: { id: number }[] = [];

  // When
  const app = await onProjectsPage(t, projects);
  await app.find({ name: 'No projects yet.' });

  // Then
  Screenshots.check({ 'projects-page-empty': await app.screenshot({ crops: [{ component: 'projects-page', name: 'empty', of: [PAGE_HEADER, { selector: 'div', pattern: /^No projects yet/, within: PAGE }] }] }) });
});

test("New project, on the page, opens the same dialog as the sidebar's +", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await onProjectsPage(t, []);

  // When
  await app.click({ selector: 'button', name: 'New project', within: PAGE });
  await app.find({ name: 'Local machine' });

  // Then
  Screenshots.check({ 'projects-page-new-project': await app.screenshot() });
});
