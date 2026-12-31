// A project's own page, which opens once you've created the project, from Project settings in its
// menu, and from a chat's + menu: its Skills tab, with a switch for each of your skills, MCP
// servers and plugins, which copies it to the project or deletes that copy, and says how the copy
// is, and the ways to the page and back (see app/ui/src/components/project-page/); and that + menu's
// list of your skills, by which are on in the project (see the add-menu/ of
// app/ui/src/components/claude-input/components/text-box/). projects.test.ts has the page as it is
// with no skills yet, and its Settings tab, resync.test.ts how the copies are in every project, on
// the Skills page, skills.test.ts the + menu's list in a session in no project, and
// remote-hosts/floqix-folder.test.ts that Claude has what's on, and not what's off, on real hosts.
//
// The MCP servers and the plugin are the mock claude's (see mockClaudeMcp.main.ts and
// mockClaudePlugins.main.ts in app/ui/src/components/skills-page/lib/). The times the copies were
// last synced are hours or days before the tests' clock (see App.NOW), so that what the page says
// of them doesn't change while a test runs.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { App } from './lib/app/app.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { HeldEvents } from './lib/held-events/heldEvents.ts';
import { ProjectCopies } from './lib/projectCopies.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';

const TIMEOUT = 300_000;
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

// The project that most tests start with, whose folder is called what it is.
const PROJECT = 'Garden';

// The page of a project, whichever it is, which of its tabs is open, and what its Skills tab shows.
const PAGE = { selector: 'main section:has(> div > button):has([role="tablist"][aria-label="About the project"])' };
const OPEN_TAB = { selector: 'main [role="tab"][aria-selected="true"]' };
const TAB_PANEL = { selector: 'main [role="tabpanel"]' };
const SWITCHES = { selector: '[role="switch"]', within: TAB_PANEL };
const SEARCH = { selector: 'input[type="search"]', within: TAB_PANEL };

// The page's name, which takes the focus as it opens, and the page's row in the sidebar.
const HEADING = { selector: 'main h1' };
const PROJECT_ROW = { selector: 'nav div:has(> [data-project-row])' };

// The menu that's open, or closing.
const MENU = { selector: '[role="menu"]' };

// The components whose crops these tests cut (see Crop): the page, its Skills tab, and the list of
// skills in the + menu.
const PAGE_CROPS = 'project-page';
const TAB_CROPS = 'project-page/components/project-skills-tab';
const LIST_CROPS = 'claude-input/components/text-box/components/add-menu/components/skill-list';

// The path of the project's folder, under its name after the host it's on, which changes from one run
// to the next. The room it has is as wide in every run.
const FOLDER_LINE = { selector: 'main header p > span:last-child', pattern: /floqix-e2e-/ };

// The skills in the app's list as most tests start: what each is for.
const SKILLS = new Map([
  ['compost', "Turns the garden's scraps into compost, step by step."],
  ['rota', 'Draws up the hose rota for the beds.'],
  ['seeds', 'Keeps track of which seeds are sown in which bed.'],
]);

// The IDs of the copies of what's on in a project with those skills and the mock claude, whose
// connector, claude.ai Linear, isn't copied (see ProjectCopies), and the compost skill's SKILL.md.
const COPIES = ['skills/compost', 'skills/rota', 'skills/seeds', 'mcpServers/github', 'mcpServers/sentry', 'mcpServers/notes-db', 'plugins/changelog@acme-tools'];
const COMPOST = 'skills/compost';
const COMPOST_FILE = 'skills/compost/SKILL.md';

// The folder where Claude Code would install the mock claude's changelog plugin, from the root of
// the test's folders.
const CHANGELOG = ['home', '.claude', 'plugins', 'cache', 'acme-tools', 'changelog', '0.4.0'];

// The SKILL.md of the skill named name, for what description says, with its instructions.
function skillFile(name: string, description: string, instructions = 'Go through it step by step.') {
  return `---\nname: ${name}\ndescription: ${description}\n---\n\n# Steps\n\n${instructions}\n`;
}

// Puts skills, each by its name with what it's for, in the list on the Skills page, for the app to
// start with.
function listSkills(folders: AppFolders, skills = SKILLS) {
  for (const [name, description] of skills) folders.write(['library', name, 'SKILL.md'], skillFile(name, description));
  folders.write(['data', 'skills.json'], JSON.stringify({ skills: [...skills.keys()].map((name) => folders.folder('library', name)) }));
}

// Gives the app project to start with, its only one, with a session in it, which is open, on one of
// hosts when it says so.
function addProject(folders: AppFolders, project: object, hosts: object[] = []) {
  folders.sessions({ tabs: [{ id: 1, title: 'Session 1', projectId: 1 }], selectedId: 1, nextId: 2, projects: [{ id: 1, open: true, ...project }], nextProjectId: 2, hosts, nextHostId: 2 });
}

// An app with your three skills, the mock claude's four MCP servers and its changelog plugin, all on
// but those whose IDs are in off, in Garden, a project on the local machine, and the test's folders.
async function garden(t: TestContext, off: string[] = []) {
  const folders = AppFolders.make(t);
  listSkills(folders);
  folders.write([...CHANGELOG, 'skills', 'changelog', 'SKILL.md'], skillFile('changelog', 'Keep the changelog up to date.'));
  addProject(folders, { name: PROJECT, path: folders.folder(PROJECT), customizationsOff: off });
  const app = await folders.startApp({ summingClaude: true });
  return { app, folders };
}

// Opens the page of app's project named name, from its menu in the sidebar, and waits for the menu
// to go, as Escape is the menu's until then.
async function openPage(app: App, name = PROJECT) {
  await app.click({ name: `Project actions for ${name}` });
  await app.click({ selector: '[role="menuitem"]', pattern: /^Project settings/ });
  await app.find({ ...HEADING, name });
  await app.waitUntilGone(MENU);
}

// Creates a project named name in folder, on the local machine, through app's New project.
async function createProject(app: App, name: string, folder: string) {
  await app.click({ name: 'New project' });
  await app.click({ name: 'Local machine' });
  await app.click({ name: 'My project' });
  await app.type(name);
  await app.press('Tab');
  await app.type(folder);
  await app.click({ selector: 'button', name: 'Create project' });
}

// Creates a project named name in folder, on an SSH host that it adds at address, through app's New
// project.
async function createProjectOnHost(app: App, address: string, name: string, folder: string) {
  await app.click({ name: 'New project' });
  await app.click({ selector: 'button', pattern: /^Add a container or host/ });
  await app.click({ selector: 'button', pattern: /^SSH host/ });
  await app.click({ selector: 'input', name: 'Hostname or IP address' });
  await app.type(address);
  await app.click({ selector: 'button', name: 'Sign in later' });
  await app.click({ selector: 'input', name: 'My project' });
  await app.type(name);
  await app.press('Tab');
  await app.type(folder);
  await app.click({ selector: 'button', name: 'Create project' });
}

// The row of what's called name, on a project's page, and its switch.
function rowOf(name: string) {
  return { selector: 'li', pattern: new RegExp(`^${name}`), within: TAB_PANEL };
}
function switchOf(name: string) {
  return { selector: '[role="switch"]', name };
}

test('Create project opens the page of the project, with everything you have on in it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  listSkills(folders);
  folders.write([...CHANGELOG, 'skills', 'changelog', 'SKILL.md'], skillFile('changelog', 'Keep the changelog up to date.'));
  const app = await folders.startApp({ summingClaude: true });

  // When
  await createProject(app, PROJECT, folders.folder(PROJECT));
  await app.waitForCount({ name: 'Synced', within: TAB_PANEL }, COPIES.length);

  // Then
  const crops = [
    { component: '', name: 'centre-panel-project', of: [{ selector: 'main' }] },
    { component: PAGE_CROPS, name: 'all-on', of: [PAGE] },
    { component: 'sidebar/components/projects-section/components/project-item', name: 'page-open', of: [PROJECT_ROW] },
  ];
  Screenshots.check({ 'project-page-created': await app.screenshot({ mask: [FOLDER_LINE], crops }) });
});

test("New session, on a new project's page, opens the empty session that the project came with, ready for a message", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  const app = await folders.startApp();
  await createProject(app, PROJECT, folders.folder(PROJECT));
  await app.find({ ...HEADING, name: PROJECT });

  // When
  await app.click({ selector: 'main button', name: 'New session' });
  await app.waitForFocus({ name: 'Prompt' });

  // Then
  // The app starts with a session of its own, so the project's is Session 2.
  const [sessions, open] = await Promise.all([app.texts({ selector: '[data-tab-row]' }), app.texts({ selector: '[data-tab-select][aria-current]' })]);
  assert.deepEqual({ sessions, open }, { sessions: ['Session 1', 'Session 2'], open: ['Session 2'] });
});

test("a project's page counts what's on of each kind, and says how the copy of each is", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, folders } = await garden(t, ['skills/seeds', 'mcpServers/sentry']);
  for (const name of ['deploy', 'seed-data']) folders.write([PROJECT, '.claude', 'skills', name, 'SKILL.md'], skillFile(name, 'One of the project itself.'));
  // The app asks Claude Code for your MCP servers and plugins as the page opens, and copies them then.
  await openPage(app);
  await changeCopies(folders);
  await app.press('Escape');
  await app.waitForFocus({ name: 'Prompt' });

  // When
  await openPage(app);
  await app.waitForCount({ name: 'Out of sync', within: TAB_PANEL }, 2);
  await app.find({ pattern: /^Claude also has deploy and seed-data/ });
  // High enough for all of it.
  await app.resize(800, 1200);

  // Then
  const crops = [
    { component: PAGE_CROPS, name: 'some-off', of: [PAGE] },
    { component: TAB_CROPS, name: 'some-off', of: [TAB_PANEL] },
    { component: TAB_CROPS, name: 'search-field', of: [SEARCH] },
    { component: TAB_CROPS, name: 'switch-section', of: [{ selector: 'section', pattern: /^MCP servers/, within: TAB_PANEL }] },
    { component: TAB_CROPS, name: 'switch-row-on', of: [rowOf('rota')] },
    { component: TAB_CROPS, name: 'switch-row-off', of: [rowOf('seeds')] },
    { component: TAB_CROPS, name: 'switch-row-out-of-sync', of: [rowOf('compost')] },
    { component: TAB_CROPS, name: 'switch-row-connector', of: [rowOf('claude.ai Linear')] },
    { component: TAB_CROPS, name: 'project-notes-own-skills', of: [{ pattern: /^Claude also has/ }] },
    { component: '', name: 'copy-status-synced', of: [copyStatusIn('rota')] },
    { component: '', name: 'copy-status-out-of-sync', of: [copyStatusIn('compost')] },
    { component: '', name: 'copy-status-changed-in-project', of: [copyStatusIn('notes-db')] },
  ];
  Screenshots.check({ 'project-page-some-off': await app.screenshot({ mask: [FOLDER_LINE], crops }) });
});

// Has the copies in Garden, of what's on, be out of sync in two ways, once they're all made: you've
// changed the compost skill since it was copied, six days ago, and the arguments of the notes-db MCP
// server were changed in the project. The others were synced hours or days ago.
async function changeCopies(folders: AppFolders) {
  const copies = new ProjectCopies(folders, PROJECT);
  const on = COPIES.filter((id) => id !== 'skills/seeds' && id !== 'mcpServers/sentry');
  for (const id of on) await copies.made(id);
  for (const id of on) copies.setSyncedAt(id, App.NOW - 3 * HOUR);
  copies.setSyncedAt(COMPOST, App.NOW - 6 * DAY);
  copies.setSyncedAt('plugins/changelog@acme-tools', App.NOW - 2 * DAY);
  folders.write(['library', 'compost', 'SKILL.md'], skillFile('compost', SKILLS.get('compost') ?? '', 'Layer greens and browns, and turn them weekly.'));
  const config = JSON.parse(copies.files()['.mcp.json']);
  config.mcpServers['notes-db'].args = ['tools/notes-db.js', '--read-only'];
  copies.change('.mcp.json', JSON.stringify(config));
}

// How the copy of what's called name is, in its row.
function copyStatusIn(name: string) {
  return { selector: 'span:has(> span > svg)', within: rowOf(name) };
}

test("turning a skill off deletes its copy in the project's folder, and leaves the others", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, folders } = await garden(t);
  const copies = new ProjectCopies(folders, PROJECT);
  for (const name of SKILLS.keys()) await copies.made(`skills/${name}`);
  await openPage(app);

  // When
  await app.click(switchOf('compost'));
  await copies.gone(COMPOST);

  // Then
  const left = Object.keys(copies.files()).filter((file) => file.startsWith('skills/'));
  assert.deepEqual(left.toSorted(), ['skills/rota/SKILL.md', 'skills/seeds/SKILL.md']);
});

test("turning a skill off deletes the link that Claude loads it through, and leaves the folder that leads to", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, folders } = await garden(t);
  const copies = new ProjectCopies(folders, PROJECT);
  await copies.made(COMPOST);
  // To your own folder, not the copy, which goes too.
  copies.link('compost', folders.folder('library', 'compost'));
  await openPage(app);

  // When
  await app.click(switchOf('compost'));
  await copies.gone(COMPOST);

  // Then
  assert.deepEqual(folders.files('library', 'compost'), { 'SKILL.md': skillFile('compost', SKILLS.get('compost') ?? '') });
});

test("turning a skill on copies it to the project's folder, as it is now", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, folders } = await garden(t, [COMPOST]);
  const changed = skillFile('compost', SKILLS.get('compost') ?? '', 'Layer greens and browns, and turn them weekly.');
  folders.write(['library', 'compost', 'SKILL.md'], changed);
  await openPage(app);

  // When
  await app.click(switchOf('compost'));
  const files = await new ProjectCopies(folders, PROJECT).made(COMPOST);

  // Then
  assert.equal(files[COMPOST_FILE], changed);
});

test('what you turn off stays off, and the page stays open, as the app reloads', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);
  await openPage(app);
  await app.click(switchOf('compost'));
  await app.find({ name: '2 of 3 on' });

  // When
  await app.reload();
  await app.find({ ...HEADING, name: PROJECT });
  await app.find({ selector: 'section', pattern: /^Skills/, within: TAB_PANEL });

  // Then
  assert.deepEqual(await app.texts({ pattern: /^\d of 3 on$/ }), ['2 of 3 on']);
});

test("Resync, on a project's page, puts your skill in place of the project's copy", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, folders } = await garden(t);
  const copies = new ProjectCopies(folders, PROJECT);
  await copies.made(COMPOST);
  copies.change(COMPOST_FILE, skillFile('compost', SKILLS.get('compost') ?? '', 'Layer greens and browns, and water them.'));
  await openPage(app);

  // When
  await app.click({ selector: 'button', name: 'Resync: compost' });
  await app.find({ name: 'Synced', within: rowOf('compost') });

  // Then
  assert.equal(copies.files()[COMPOST_FILE], skillFile('compost', SKILLS.get('compost') ?? ''));
});

test("a skill that you change while a project's page is open can be resynced there once you come back to the window", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, folders } = await garden(t);
  const changed = skillFile('compost', SKILLS.get('compost') ?? '', 'Layer greens and browns, and turn them weekly.');
  await openPage(app);
  await app.find({ name: 'Synced', within: rowOf('compost') });
  folders.write(['library', 'compost', 'SKILL.md'], changed);

  // When
  await app.comeBack();
  await app.click({ selector: 'button', name: 'Resync: compost' });
  await app.find({ name: 'Synced', within: rowOf('compost') });

  // Then
  assert.equal(new ProjectCopies(folders, PROJECT).files()[COMPOST_FILE], changed);
});

test("a project's page searches the skills, MCP servers and plugins at once, by their names and what they're for", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);
  await openPage(app);
  await app.click(SEARCH);

  // When
  await app.type('keep');
  await app.waitForCount(SWITCHES, 2);
  await app.waitForCount({ name: 'Synced', within: TAB_PANEL }, 2);

  // Then
  Screenshots.check({ 'project-page-search': await app.screenshot({ mask: [FOLDER_LINE], crops: [{ component: TAB_CROPS, name: 'search', of: [TAB_PANEL] }, { component: TAB_CROPS, name: 'search-field-typed', of: [SEARCH] }] }) });
});

test("a search on a project's page that finds nothing says so and offers to clear it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);
  await openPage(app);
  await app.click(SEARCH);

  // When
  await app.type('tractor');
  await app.find({ name: 'Nothing matches.' });

  // Then
  Screenshots.check({ 'project-page-search-no-match': await app.screenshot({ mask: [FOLDER_LINE], crops: [{ component: TAB_CROPS, name: 'search-no-match', of: [TAB_PANEL] }] }) });
});

test("Escape in the search on a project's page clears it, and leaves the page open", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);
  await openPage(app);
  await app.click(SEARCH);
  await app.type('keep');
  await app.waitForCount(SWITCHES, 2);

  // When
  await app.press('Escape');
  await app.waitForCount(SWITCHES, COPIES.length + 1);

  // Then
  assert.deepEqual(await app.texts(HEADING), [PROJECT]);
});

test("Open Skills, on a project's page with none, opens the Skills page", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  addProject(folders, { name: PROJECT, path: folders.folder(PROJECT) });
  const app = await folders.startApp();
  await openPage(app);

  // When
  await app.click({ name: 'Open Skills' });
  await app.waitUntilGone({ ...HEADING, name: PROJECT });

  // Then
  assert.deepEqual(await app.texts(HEADING), ['Skills']);
});

test("while a project's host is offline, its page says so, and what comes of turning something on", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  listSkills(folders);
  // The app can't reach it, as no container added before a mock started can be.
  const host = { id: 1, name: 'build-box-in-the-corner-of-the-lab-by-the-window', address: 'build-box', reach: 'claude@build-box:2222 ssh-ed25519 AAAA' };
  addProject(folders, { name: PROJECT, path: '/home/claude', hostId: 1, customizationsOff: ['skills/seeds'] }, [host]);
  const app = await folders.startApp({ args: new HeldEvents(folders, []).args });

  // When
  await openPage(app);
  await app.waitForCount({ name: 'Offline', within: TAB_PANEL }, 2);

  // Then
  const note = { selector: 'p', pattern: /is offline\. What you turn on/, within: TAB_PANEL };
  // High enough for what's under the switches.
  await app.resize(800, 920);
  const crops = [
    { component: PAGE_CROPS, name: 'host-offline', of: [PAGE] },
    { component: TAB_CROPS, name: 'project-notes-host-offline', of: [note] },
    { component: '', name: 'copy-status-offline', of: [copyStatusIn('compost')] },
  ];
  Screenshots.check({ 'project-page-offline': await app.screenshot({ crops }) });
});

test("while a project's host has a host server from before Claude loaded copies, its page says to update it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  listSkills(folders);
  const app = await folders.startApp({ args: new HeldEvents(folders, []).args });

  // When
  await createProjectOnHost(app, 'before-copies', PROJECT, '/home/me/garden');
  await app.waitForCount({ selector: 'li', pattern: /Can't check/, within: TAB_PANEL }, SKILLS.size);

  // Then
  // High enough for all of the tab.
  await app.resize(800, 920);
  Screenshots.check({ 'project-page-outdated-host': await app.screenshot({ crops: [{ component: TAB_CROPS, name: 'outdated-host', of: [TAB_PANEL] }] }) });
});

test("what Claude has in no session has a switch that's off and disabled, which says why", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  listSkills(folders);
  // More than Floqix copies.
  folders.writeBytes(['library', 'seeds', 'catalogue.bin'], Buffer.alloc(21 * 1024 * 1024));
  folders.write([...CHANGELOG, 'skills', 'changelog', 'SKILL.md'], skillFile('changelog', 'Keep the changelog up to date.'));
  addProject(folders, { name: PROJECT, path: folders.folder(PROJECT) });
  const app = await folders.startApp({ summingClaude: true });
  folders.remove('library', 'rota');
  await app.click({ selector: 'nav button', name: 'Skills' });
  await app.click({ selector: '[role="tab"]', name: 'Plugins' });
  await app.click({ selector: 'main button', pattern: /^changelog/ });
  await app.click({ selector: 'main button', name: 'Disable' });
  await app.find({ selector: 'main button', name: 'Enable' });

  // When
  await openPage(app);
  await app.find({ name: "Can't be copied", within: rowOf('seeds') });
  await app.waitForCount({ name: 'Synced', within: TAB_PANEL }, 4);
  // High enough for all of it.
  await app.resize(800, 1200);

  // Then
  const crops = [
    { component: TAB_CROPS, name: 'not-available', of: [TAB_PANEL] },
    { component: TAB_CROPS, name: 'switch-row-not-available', of: [rowOf('changelog')] },
    { component: '', name: 'copy-status-not-copied', of: [copyStatusIn('seeds')] },
  ];
  Screenshots.check({ 'project-page-not-available': await app.screenshot({ mask: [FOLDER_LINE], crops }) });
});

test('in the narrowest window, a project’s page keeps long names and every button in it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const name = 'The allotment by the old railway station that we share with the neighbours, beds 1 to 14';
  const long = 'turn-the-scraps-of-the-whole-allotment-into-compost-and-spread-it';
  const folders = AppFolders.make(t);
  listSkills(folders, new Map([[long, `${SKILLS.get('compost')} Asks which beds to spread it on, how much each of them needs, and who has the wheelbarrow that week.`], ...SKILLS]));
  addProject(folders, { name, path: folders.folder(PROJECT) });
  const app = await folders.startApp();
  const copies = new ProjectCopies(folders, PROJECT);
  await copies.made(`skills/${long}`);
  for (const skill of SKILLS.keys()) {
    await copies.made(`skills/${skill}`);
    copies.setSyncedAt(`skills/${skill}`, App.NOW - 3 * HOUR);
  }
  copies.change(`skills/${long}/SKILL.md`, skillFile(long, 'Changed in the project.'));

  // When
  await openPage(app, name);
  await app.find({ name: 'Out of sync', within: TAB_PANEL });
  await app.resize(App.NARROWEST, 900);

  // Then
  const crops = [
    { component: PAGE_CROPS, name: 'narrowest', of: [PAGE] },
    { component: TAB_CROPS, name: 'switch-row-narrowest', of: [rowOf(long)] },
  ];
  Screenshots.check({ 'project-page-narrowest': await app.screenshot({ mask: [FOLDER_LINE], crops }) });
});

test("the button over a project's page goes back to the page it opened over, with what you typed there", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);
  await app.click({ selector: 'nav button', name: 'Tasks' });
  await app.click({ selector: 'header button', name: 'New task' });
  await app.waitForFocus({ selector: 'input', name: 'Name' });
  await app.type('Order seed potatoes');
  await openPage(app);

  // When
  await app.click({ selector: 'main button', name: 'New task' });
  await app.waitUntilGone({ ...HEADING, name: PROJECT });

  // Then
  assert.equal((await app.find({ selector: 'main input', name: 'Name' })).value, 'Order seed potatoes');
});

test("Escape on a project's page goes back to the chat it opened over, with what you typed there", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);
  await app.click({ name: 'Prompt' });
  await app.type('Order seed potatoes');
  await openPage(app);

  // When
  await app.press('Escape');
  await app.waitForFocus({ name: 'Prompt' });

  // Then
  assert.equal((await app.find({ name: 'Prompt' })).value, 'Order seed potatoes');
});

test("a project's page that you opened with the keyboard takes the focus to its name, and gives it back to the menu's button as you go back", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);
  // From the project's row, over its +, to its ⋮.
  await app.click({ name: `Toggle ${PROJECT} sessions` });
  await app.press('Tab');
  await app.press('Tab');
  await app.press('Enter');
  await app.waitForFocus({ selector: '[role="menuitem"]', pattern: /^Rename/ });
  await app.press('ArrowDown');
  await app.waitForFocus({ selector: '[role="menuitem"]', pattern: /^Project settings/ });
  await app.press('Enter');
  await app.waitForFocus({ ...HEADING, name: PROJECT });
  await app.waitUntilGone(MENU);

  // When
  await app.press('Escape');
  await app.waitUntilGone(HEADING);

  // Then
  assert.equal(await app.until('something to have the focus', 'document.activeElement?.getAttribute("aria-label")'), `Project actions for ${PROJECT}`);
});

test("Project settings, in a project's menu, opens the project's page on its skills", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);
  await app.click({ name: `Project actions for ${PROJECT}` });

  // When
  await app.click({ selector: '[role="menuitem"]', pattern: /^Project settings/ });
  await app.waitForFocus({ ...HEADING, name: PROJECT });

  // Then
  assert.deepEqual(await app.texts(OPEN_TAB), ['Skills']);
});

test("Manage skills, in the + menu of a session in a project, opens the project's page on its skills", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);
  await app.waitForFocus({ name: 'Prompt' });
  await app.click({ name: 'Add files or skills' });
  await app.click({ selector: '[role="menuitem"]', pattern: /^Skills/ });

  // When
  await app.click({ name: 'Manage skills' });
  await app.waitForFocus({ ...HEADING, name: PROJECT });

  // Then
  assert.deepEqual(await app.texts(OPEN_TAB), ['Skills']);
});

test("Escape on a project's page that Manage skills opened goes back to the chat, where what you type goes in the text box", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);
  await app.waitForFocus({ name: 'Prompt' });
  await app.click({ name: 'Add files or skills' });
  await app.click({ selector: '[role="menuitem"]', pattern: /^Skills/ });
  await app.click({ name: 'Manage skills' });
  await app.waitForFocus({ ...HEADING, name: PROJECT });

  // When
  await app.press('Escape');
  await app.waitUntilGone(HEADING);
  await app.type('Order seed potatoes');

  // Then
  assert.equal((await app.find({ name: 'Prompt' })).value, 'Order seed potatoes');
});

test("the + menu's Skills, in a session in a project, lists the skills that are off there to install, then those that are on", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t, [COMPOST]);
  await app.waitForFocus({ name: 'Prompt' });
  await app.click({ name: 'Add files or skills' });

  // When
  await app.click({ selector: '[role="menuitem"]', pattern: /^Skills/ });
  await app.find({ selector: '[role="option"]', pattern: /^rota/ });

  // Then
  Screenshots.check({ 'project-skills-menu': await app.screenshot({ crops: [{ component: LIST_CROPS, name: 'some-off-in-project', of: [MENU] }] }) });
});

test("the + menu's Skills lists a skill that's on in the session's project, but couldn't be copied there, to install", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  listSkills(folders);
  // More than Floqix copies.
  folders.writeBytes(['library', 'compost', 'recipes.bin'], Buffer.alloc(21 * 1024 * 1024));
  addProject(folders, { name: PROJECT, path: folders.folder(PROJECT) });
  const app = await folders.startApp({ summingClaude: true });
  // They're copied one after another, in the list's order, which ends with this one.
  await new ProjectCopies(folders, PROJECT).made('skills/seeds');
  await app.waitForFocus({ name: 'Prompt' });
  await app.click({ name: 'Add files or skills' });

  // When
  await app.click({ selector: '[role="menuitem"]', pattern: /^Skills/ });
  await app.find({ selector: '[role="option"]', pattern: /^compost.*Install$/ });

  // Then
  Screenshots.check({ 'project-skills-menu-not-copied': await app.screenshot({ crops: [{ component: LIST_CROPS, name: 'not-copied-to-project', of: [MENU] }] }) });
});

test("the + menu's Skills says that there's none to install while every skill is on in the session's project", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);
  await app.waitForFocus({ name: 'Prompt' });
  await app.click({ name: 'Add files or skills' });

  // When
  await app.click({ selector: '[role="menuitem"]', pattern: /^Skills/ });
  await app.find({ selector: '[role="option"]', pattern: /^rota/ });

  // Then
  Screenshots.check({ 'project-skills-menu-all-on': await app.screenshot({ crops: [{ component: LIST_CROPS, name: 'all-on-in-project', of: [MENU] }] }) });
});
