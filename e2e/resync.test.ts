// The copies of what you've added in each of your projects, as the Skills page shows them: how
// they are, at the end of each row, and on the Projects tab of the page that a row opens, with its
// bar, its search and Resync, for one project or for all that need it; for a skill, an MCP server
// and a plugin; and in projects on the local machine, in a container and on an SSH host, which are
// mocks here (see app/ui/src/components/skills-page/components/customization-page/).
// floqix-folder.test.ts has what goes in the folder that the copies are in, and
// remote-hosts/floqix-folder.test.ts the same on real hosts.
//
// The app makes the copies as it starts. Each test then changes what they're copies of, or a copy,
// as you could while the app runs, and the page looks at them as it opens, and as you come back to
// the window. The times they were last synced are hours or days before the tests' clock (see
// App.NOW), so that what the page says of them doesn't change while a test runs.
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

// The sidebar's row that opens the Skills page, and the one of the session that each app starts
// with, which leaves the page.
const SKILLS_ROW = { selector: 'nav button', name: 'Skills' };
const SESSION_ROW = { selector: 'nav button', pattern: /^Session 1/ };

// The page that the compost skill's row on the Skills page opens, and its Projects tab, by its
// button and by what it shows, with its table's rows and their Status cells.
const PAGE = { selector: 'main section[aria-label="compost"]' };
const PROJECTS = { selector: '[role="tab"]', pattern: /^Projects/ };
const PROJECTS_TAB = { selector: 'main section[aria-label="Projects"]' };
const ROWS = { selector: 'tbody tr', within: PROJECTS_TAB };
const STATUSES = { selector: 'tbody td:nth-child(3)', within: PROJECTS_TAB };

// The components whose crops these tests cut (see Crop): the page, and its Projects tab.
const PAGE_CROPS = 'skills-page/components/customization-page';
const TAB_CROPS = 'skills-page/components/customization-page/components/projects-tab';

// What shows the absolute path of a skill's folder, which changes from one run to the next.
const PATHS = { selector: 'dd', pattern: /floqix-e2e-/ };

// The ID of the compost skill's copy in a project (see ProjectCopies), and that copy's SKILL.md.
const COMPOST = 'skills/compost';
const COMPOST_FILE = 'skills/compost/SKILL.md';

// What the compost skill's SKILL.md says once you've changed it, since the app copied it as it
// started, and once it was changed in a project.
const YOURS = skillFile('compost', 'Layer greens and browns, and turn them weekly.');
const THEIRS = skillFile('compost', 'Layer greens and browns, and water them.');

// The plugin of the mock claude's that has a folder once a test makes it (see
// app/ui/src/components/skills-page/lib/claude-plugins/mockClaudePlugins.main.ts), by its copies'
// ID, and the file of its skill in a copy. What the skill says is what tells its versions apart.
const PLUGIN = 'plugins/changelog@acme-tools';
const PLUGIN_SKILL = 'skills/changelog/SKILL.md';
const EACH_COMMIT = skillFile('changelog', 'Add a line for each commit.');
const EACH_PULL_REQUEST = skillFile('changelog', 'Add a line for each pull request.');

// A container and an SSH host that the app can't reach, as none added before a mock started can be.
const OFFLINE_HOSTS = [
  { id: 1, name: 'build-box', address: 'build-box', reach: 'claude@build-box:2222 ssh-ed25519 AAAA' },
  { id: 2, name: 'shed', address: 'shed', reach: 'floqix@shed:2222 ssh-ed25519 AAAA', linux: { user: 'me', port: 2222 } },
];

// The SKILL.md of the skill named name, with its instructions.
function skillFile(name: string, instructions: string) {
  return `---\nname: ${name}\ndescription: Tends the ${name}, step by step.\n---\n\n# Steps\n\n${instructions}\n`;
}

// Installs a version of the plugin, whose skill has the SKILL.md text, in a folder of its own, as
// Claude Code does when you update a plugin.
function installPlugin(folders: AppFolders, version: string, text: string) {
  folders.write(['home', '.claude', 'plugins', 'cache', 'acme-tools', 'changelog', version, ...PLUGIN_SKILL.split('/')], text);
}

// Writes the SKILL.md of your skill named name, on the local machine.
function writeSkill(folders: AppFolders, name: string, text: string) {
  folders.write(['library', name, 'SKILL.md'], text);
}

// Puts the skills named names in the list on the Skills page, for the app to start with.
function listSkills(folders: AppFolders, names: string[]) {
  for (const name of names) writeSkill(folders, name, skillFile(name, 'Layer greens and browns.'));
  folders.write(['data', 'skills.json'], JSON.stringify({ skills: names.map((name) => folders.folder('library', name)) }));
}

// A project on the local machine for each of names, in the folder by its name, with the compost
// skill turned off in those that off names.
function localProjects(folders: AppFolders, names: string[], off: string[] = []) {
  return names.map((name, index) => {
    const project = { id: index + 1, name, path: folders.folder(name), open: false };
    return off.includes(name) ? { ...project, customizationsOff: [COMPOST] } : project;
  });
}

// Gives the app projects, on hosts, to start with.
function addProjects(folders: AppFolders, projects: object[], hosts: object[] = []) {
  folders.sessions({ tabs: [{ id: 1, title: 'Session 1' }], selectedId: 1, nextId: 2, projects, nextProjectId: 10, hosts, nextHostId: 3 });
}

// An app with the compost skill, which you've changed since it was copied to the projects named
// names, six days ago, and which is turned off in those that off names.
async function changedSince(t: TestContext, names: string[], off: string[] = []) {
  const folders = AppFolders.make(t);
  listSkills(folders, ['compost']);
  addProjects(folders, localProjects(folders, [...names, ...off], off));
  const app = await folders.startApp();
  for (const name of names) {
    const copies = new ProjectCopies(folders, name);
    await copies.made(COMPOST);
    copies.setSyncedAt(COMPOST, App.NOW - 6 * DAY);
  }
  writeSkill(folders, 'compost', YOURS);
  return { folders, app };
}

// An app on the Skills page, with copies of the compost skill and the plugin in a project,
// Allotment, and the test's folders. It has looked for what your projects lack by itself, as it
// does ten seconds after it starts, and which is when it copies a plugin, as it asks Claude Code
// for your plugins first. So what a test changes from then on, the page finds only once it looks
// itself.
async function lookedOver(t: TestContext) {
  const folders = AppFolders.make(t);
  listSkills(folders, ['compost']);
  installPlugin(folders, '0.4.0', EACH_COMMIT);
  addProjects(folders, localProjects(folders, ['Allotment']));
  const app = await folders.startApp({ summingClaude: true });
  const copies = new ProjectCopies(folders, 'Allotment');
  await copies.made(PLUGIN);
  await app.click(SKILLS_ROW);
  return { folders, app, copies };
}

// An app with a project for each way that the copy of your compost skill can be, on the compost
// skill's Projects tab, in a window high enough for all of it, and the test's folders. You've
// changed the skill since it was copied to Allotment; Bee hives has it as it is now; it was changed
// in Greenhouse; Floqix won't write in Orchard, whose folder for the copies is a link; Old meadow's
// own folder isn't there; and Seed catalogue and Weather station are in a container and on an SSH
// host that are offline.
async function everyWay(t: TestContext) {
  const folders = AppFolders.make(t);
  listSkills(folders, ['compost']);
  const [allotment, beeHives, greenhouse] = ['Allotment', 'Bee hives', 'Greenhouse'].map((name) => new ProjectCopies(folders, name));
  folders.link(['Orchard', '.floqix', 'skills'], folders.folder('shared'));
  const projects = [
    ...localProjects(folders, ['Allotment', 'Bee hives', 'Greenhouse', 'Orchard']),
    { id: 5, name: 'Old meadow', path: `${folders.root}/gone`, open: false },
    { id: 6, name: 'Seed catalogue', path: '/home/claude', open: false, hostId: 1 },
    { id: 7, name: 'Weather station', path: '/home/gardener/weather-station', open: false, hostId: 2 },
  ];
  addProjects(folders, projects, OFFLINE_HOSTS);
  const app = await folders.startApp({ args: new HeldEvents(folders, []).args });
  await Promise.all([allotment, beeHives, greenhouse].map((copies) => copies.made(COMPOST)));
  writeSkill(folders, 'compost', YOURS);
  allotment.setSyncedAt(COMPOST, App.NOW - 6 * DAY);
  beeHives.change(COMPOST_FILE, YOURS);
  beeHives.setSyncedAt(COMPOST, App.NOW - 3 * HOUR);
  greenhouse.change(COMPOST_FILE, THEIRS);
  greenhouse.setSyncedAt(COMPOST, App.NOW - 2 * DAY);
  await app.resize(1100, 860);
  await app.click(SKILLS_ROW);
  await openProjectsTab(app, 'compost');
  return { folders, app };
}

// Opens the page of what's called name, from its row on app's Skills page, on its Projects tab, and
// waits until each project's copy has been checked.
async function openProjectsTab(app: App, name: string) {
  await app.click({ selector: 'main button', pattern: new RegExp(`^${name}`) });
  await app.click(PROJECTS);
  await app.find(PROJECTS_TAB);
  await app.waitUntilGone({ name: 'Checking…' });
}

// The row of the project named name, on the Projects tab.
function rowOf(name: string) {
  return { selector: 'tbody tr', pattern: new RegExp(`^${name}`), within: PROJECTS_TAB };
}

// Adds a container or an SSH host, as kind says, at address to app, through New project, without
// signing Claude in there, with a project in it named project, in folder on an SSH host.
async function addHostWithProject(app: App, kind: RegExp, address: string, project: string, folder?: string) {
  await app.click({ name: 'New project' });
  await app.click({ selector: 'button', pattern: /^Add a container or host/ });
  await app.click({ selector: 'button', pattern: kind });
  await app.click({ selector: 'input', name: 'Hostname or IP address' });
  await app.type(address);
  await app.click({ selector: 'button', name: 'Sign in later' });
  await app.click({ selector: 'input', name: 'My project' });
  await app.type(project);
  if (folder) {
    await app.press('Tab');
    await app.type(folder);
  }
  await app.click({ selector: 'button', name: 'Create project' });
  await app.waitUntilGone({ selector: '[role="dialog"]' });
}

test('a row on the Skills page says how the copies in your projects are, and which can’t be made', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  listSkills(folders, ['compost', 'rota', 'seeds']);
  // More than Floqix copies.
  folders.writeBytes(['library', 'seeds', 'catalogue.bin'], Buffer.alloc(21 * 1024 * 1024));
  addProjects(folders, localProjects(folders, ['Allotment', 'Orchard']));
  const app = await folders.startApp();
  await Promise.all(['Allotment', 'Orchard'].map((name) => new ProjectCopies(folders, name).made('skills/rota')));
  writeSkill(folders, 'compost', YOURS);

  // When
  await app.click(SKILLS_ROW);
  await app.find({ name: '2 out of sync' });
  await app.find({ name: 'Synced' });
  await app.find({ name: "Can't be copied" });

  // Then
  const crops = [
    { component: 'skills-page', name: 'skills-out-of-sync', of: [{ selector: 'main' }] },
    { component: 'skills-page', name: 'sync-label-out-of-sync', of: [{ name: '2 out of sync' }] },
    { component: 'skills-page', name: 'sync-label-synced', of: [{ name: 'Synced' }] },
    { component: 'skills-page', name: 'sync-label-not-copied', of: [{ name: "Can't be copied" }] },
  ];
  Screenshots.check({ 'resync-rows': await app.screenshot({ crops }) });
});

test("a skill's Projects tab says how its copy in each project is, with those that need you first", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await everyWay(t);

  // When
  await app.waitForCount(ROWS, 7);

  // Then
  const crops = [
    { component: PAGE_CROPS, name: 'projects-open', of: [PAGE] },
    { component: TAB_CROPS, name: 'every-state', of: [PROJECTS_TAB] },
    { component: TAB_CROPS, name: 'copy-row-out-of-sync', of: [rowOf('Allotment')] },
    { component: TAB_CROPS, name: 'copy-row-changed-in-project', of: [rowOf('Greenhouse')] },
    { component: TAB_CROPS, name: 'copy-row-failed', of: [rowOf('Orchard')] },
    { component: TAB_CROPS, name: 'copy-row-synced', of: [rowOf('Bee hives')] },
    { component: TAB_CROPS, name: 'copy-row-folder-not-found', of: [rowOf('Old meadow')] },
    { component: TAB_CROPS, name: 'copy-row-offline', of: [rowOf('Seed catalogue')] },
    { component: TAB_CROPS, name: 'sync-meter', of: [{ selector: 'div:has(> [aria-label="Show only"])', within: PROJECTS_TAB }] },
    { component: TAB_CROPS, name: 'resync-all-button', of: [{ selector: 'button', name: 'Resync 3 projects' }] },
    { component: '', name: 'resync-button', of: [{ selector: 'button', name: 'Resync: Allotment' }] },
    { component: '', name: 'resync-button-try-again', of: [{ selector: 'button', name: 'Try again: Orchard' }] },
    { component: '', name: 'copy-state-icon-each-state', of: [{ ...STATUSES, nth: 0 }, { ...STATUSES, nth: -1 }] },
  ];
  Screenshots.check({ 'resync-projects': await app.screenshot({ crops }) });
});

test('in the narrowest window, a project’s status says when it was last synced, and an icon which host it’s on', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await everyWay(t);

  // When
  await app.resize(App.NARROWEST, 1000);

  // Then
  const crops = [
    { component: PAGE_CROPS, name: 'narrowest', of: [PAGE] },
    { component: TAB_CROPS, name: 'narrowest', of: [PROJECTS_TAB] },
    { component: TAB_CROPS, name: 'copy-row-narrow', of: [rowOf('Allotment')] },
    { component: TAB_CROPS, name: 'project-host-icon', of: [rowOf('Seed catalogue')] },
  ];
  Screenshots.check({ 'resync-projects-narrow': await app.screenshot({ crops }) });
});

test("a skill's page opens on its instructions each time, with Projects marked while a copy needs you", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await everyWay(t);
  await app.click({ selector: 'main button', name: 'Skills' });

  // When
  await app.click({ selector: 'main button', pattern: /^compost/ });
  await app.find({ selector: '[role="tab"][aria-selected="true"]', name: 'Instructions' });

  // Then
  Screenshots.check({ 'resync-marked': await app.screenshot({ mask: [PATHS], crops: [{ component: PAGE_CROPS, name: 'projects-marked', of: [PAGE] }] }) });
});

test('a skill that you change while its page is open can be resynced once you come back to the window', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { folders, app, copies } = await lookedOver(t);
  await openProjectsTab(app, 'compost');
  await app.find({ name: 'Synced', within: rowOf('Allotment') });
  writeSkill(folders, 'compost', YOURS);

  // When
  await app.comeBack();
  await app.click({ selector: 'button', name: 'Resync: Allotment' });
  await app.find({ name: 'Synced', within: rowOf('Allotment') });

  // Then
  assert.equal(copies.files()[COMPOST_FILE], YOURS);
});

test("Resync, on a project's row, syncs that project alone", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await everyWay(t);

  // When
  await app.click({ selector: 'button', name: 'Resync: Greenhouse' });
  await app.find({ name: 'Synced', within: rowOf('Greenhouse') });

  // Then
  Screenshots.check({ 'resync-one': await app.screenshot() });
});

test("Resync puts your skill in place of the project's copy, what was changed there too", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { folders, app } = await everyWay(t);

  // When
  await app.click({ selector: 'button', name: 'Resync: Greenhouse' });
  await app.find({ name: 'Synced', within: rowOf('Greenhouse') });

  // Then
  assert.equal(new ProjectCopies(folders, 'Greenhouse').files()[COMPOST_FILE], YOURS);
});

test('Resync 3 projects syncs all that need it, and says why one couldn’t be', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await everyWay(t);

  // When
  await app.click({ selector: 'button', name: 'Resync 3 projects' });
  await app.waitForCount({ name: 'Synced', within: PROJECTS_TAB }, 3);
  await app.waitUntilGone({ name: 'Syncing…' });

  // Then
  Screenshots.check({ 'resync-all': await app.screenshot({ crops: [{ component: TAB_CROPS, name: 'resynced', of: [PROJECTS_TAB] }] }) });
});

test('what a part of the bar is, under it, shows only the projects in it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await everyWay(t);

  // When
  await app.click({ selector: 'button', name: '3 out of sync' });
  await app.waitForCount(ROWS, 3);

  // Then
  const crops = [
    { component: TAB_CROPS, name: 'one-group-shown', of: [PROJECTS_TAB] },
    { component: TAB_CROPS, name: 'sync-meter-group-picked', of: [{ selector: 'div:has(> [aria-label="Show only"])', within: PROJECTS_TAB }] },
  ];
  Screenshots.check({ 'resync-one-group': await app.screenshot({ crops }) });
});

test("a project that you've turned the skill off in says so, apart from those that are out of sync", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await changedSince(t, ['Allotment', 'Orchard'], ['Greenhouse']);
  await app.click(SKILLS_ROW);

  // When
  await openProjectsTab(app, 'compost');
  await app.waitForCount(ROWS, 3);

  // Then
  const crops = [
    { component: TAB_CROPS, name: 'off-in-a-project', of: [PROJECTS_TAB] },
    { component: TAB_CROPS, name: 'copy-row-off', of: [rowOf('Greenhouse')] },
  ];
  Screenshots.check({ 'resync-off': await app.screenshot({ crops }) });
});

test("a skill that's off in all of your projects says Off in its row on the Skills page", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await changedSince(t, [], ['Allotment', 'Orchard']);

  // When
  await app.click(SKILLS_ROW);
  await app.find({ name: 'Off' });

  // Then
  Screenshots.check({ 'resync-row-off': await app.screenshot({ crops: [{ component: 'skills-page', name: 'sync-label-off', of: [{ name: 'Off' }] }] }) });
});

test('a search that finds no project says so and offers to clear it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await changedSince(t, ['Allotment', 'Orchard']);
  await app.click(SKILLS_ROW);
  await openProjectsTab(app, 'compost');
  await app.click({ selector: 'button', name: 'Search projects' });

  // When
  await app.type('tractor');
  await app.find({ name: 'No projects match.' });

  // Then
  Screenshots.check({ 'resync-search-no-match': await app.screenshot({ crops: [{ component: TAB_CROPS, name: 'search-no-match', of: [PROJECTS_TAB] }] }) });
});

test("Escape in the tab's search closes the search, not the page", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await changedSince(t, ['Allotment', 'Orchard']);
  await app.click(SKILLS_ROW);
  await openProjectsTab(app, 'compost');
  await app.click({ selector: 'button', name: 'Search projects' });
  await app.type('orchard');
  await app.waitForCount(ROWS, 1);

  // When
  await app.press('Escape');
  await app.waitUntilGone({ selector: 'input', name: 'Search projects' });

  // Then
  assert.deepEqual(await app.texts({ selector: 'h1' }), ['compost']);
});

test('with a single project, its Projects tab has only its row', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await changedSince(t, ['Allotment']);
  await app.click(SKILLS_ROW);

  // When
  await openProjectsTab(app, 'compost');

  // Then
  Screenshots.check({ 'resync-one-project': await app.screenshot({ crops: [{ component: TAB_CROPS, name: 'one-project', of: [PROJECTS_TAB] }] }) });
});

test('while you have no projects, the Projects tab says that each you add gets a copy', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  listSkills(folders, ['compost']);
  const app = await folders.startApp();
  await app.click(SKILLS_ROW);
  await app.click({ selector: 'main button', pattern: /^compost/ });

  // When
  await app.click(PROJECTS);
  await app.find({ name: 'No projects yet.' });

  // Then
  Screenshots.check({ 'resync-no-projects': await app.screenshot({ crops: [{ component: TAB_CROPS, name: 'no-projects', of: [{ selector: '[role="tabpanel"]' }] }] }) });
});

test("the Projects tab of a skill that Floqix can't copy says why, in place of your projects", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  listSkills(folders, ['seeds']);
  folders.writeBytes(['library', 'seeds', 'catalogue.bin'], Buffer.alloc(21 * 1024 * 1024));
  addProjects(folders, localProjects(folders, ['Allotment', 'Orchard']));
  const app = await folders.startApp();
  await app.click(SKILLS_ROW);

  // When
  await openProjectsTab(app, 'seeds');
  await app.find({ pattern: /^Floqix can't copy seeds to your projects\./ });

  // Then
  Screenshots.check({ 'resync-not-copied': await app.screenshot({ crops: [{ component: TAB_CROPS, name: 'not-copied', of: [PROJECTS_TAB] }] }) });
});

test('projects in a container and on an SSH host are resynced there too', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  listSkills(folders, ['compost']);
  const app = await folders.startApp({ args: new HeldEvents(folders, []).args });
  await addHostWithProject(app, /^Container The app's container/, 'localhost', 'Seed catalogue');
  await addHostWithProject(app, /^SSH host A Linux host/, 'build-box', 'Weather station', '/home/me/weather-station');
  await app.click(SKILLS_ROW);
  await app.find({ name: 'Synced' });
  writeSkill(folders, 'compost', YOURS);
  await app.click({ selector: 'nav button', name: 'Hosts' });
  await app.click(SKILLS_ROW);
  await openProjectsTab(app, 'compost');

  // When
  await app.click({ selector: 'button', name: 'Resync 2 projects' });
  await app.waitForCount({ name: 'Synced', within: PROJECTS_TAB }, 2);
  await app.waitUntilGone({ name: 'Syncing…' });

  // Then
  Screenshots.check({ 'resync-on-hosts': await app.screenshot({ crops: [{ component: TAB_CROPS, name: 'all-synced', of: [PROJECTS_TAB] }] }) });
});

test('a project on a host whose host server is from before Claude loaded copies says to update the host', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  listSkills(folders, ['compost']);
  addProjects(folders, localProjects(folders, ['Allotment']));
  const app = await folders.startApp({ args: new HeldEvents(folders, []).args });
  const allotment = new ProjectCopies(folders, 'Allotment');
  await allotment.made(COMPOST);
  allotment.setSyncedAt(COMPOST, App.NOW - 3 * HOUR);
  await addHostWithProject(app, /^SSH host A Linux host/, 'before-copies', 'Weather station', '/home/me/weather-station');
  await app.resize(1100, 600);
  await app.click(SKILLS_ROW);

  // When
  await openProjectsTab(app, 'compost');
  await app.find({ name: 'Update before-copies on the Hosts page' });

  // Then
  Screenshots.check({ 'resync-outdated-host': await app.screenshot({ crops: [{ component: TAB_CROPS, name: 'copy-row-outdated-host', of: [rowOf('Weather station')] }] }) });
});

test("an MCP server's page has the same Projects tab, where one changed in a project is out of sync", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await changedServer(t);

  // When
  await openProjectsTab(app, 'notes-db');

  // Then
  Screenshots.check({ 'resync-mcp-server': await app.screenshot() });
});

test("Resync puts an MCP server's settings back in a project, and leaves the project's others", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { folders, app } = await changedServer(t);
  await openProjectsTab(app, 'notes-db');

  // When
  await app.click({ selector: 'button', name: 'Resync: Allotment' });
  await app.find({ name: 'Synced', within: rowOf('Allotment') });

  // Then
  const { mcpServers } = JSON.parse(new ProjectCopies(folders, 'Allotment').files()['.mcp.json']);
  assert.deepEqual(mcpServers, {
    github: { type: 'http', url: 'https://api.githubcopilot.com/mcp/' },
    sentry: { type: 'http', url: 'https://mcp.sentry.dev/mcp' },
    'notes-db': { type: 'stdio', command: 'node', args: ['tools/notes-db.js'] },
  });
});

test("a plugin's page has the same Projects tab, where one you've updated since is out of sync", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  addProjects(folders, localProjects(folders, ['Allotment', 'Orchard']));
  installPlugin(folders, '0.4.0', EACH_COMMIT);
  const app = await folders.startApp({ summingClaude: true });
  // The app asks Claude Code for your plugins as the page opens, and copies them then.
  await app.click(SKILLS_ROW);
  for (const name of ['Allotment', 'Orchard']) {
    const copies = new ProjectCopies(folders, name);
    await copies.made(PLUGIN);
    copies.setSyncedAt(PLUGIN, App.NOW - 2 * DAY);
  }
  installPlugin(folders, '0.5.0', EACH_PULL_REQUEST);
  await app.click(SESSION_ROW);
  await app.click(SKILLS_ROW);
  await app.click({ selector: '[role="tab"]', name: 'Plugins' });

  // When
  await openProjectsTab(app, 'changelog');

  // Then
  Screenshots.check({ 'resync-plugin': await app.screenshot() });
});

test('a plugin that you update while its page is open is resynced as the version that you have now', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { folders, app, copies } = await lookedOver(t);
  await app.click({ selector: '[role="tab"]', name: 'Plugins' });
  await openProjectsTab(app, 'changelog');
  await app.find({ name: 'Synced', within: rowOf('Allotment') });
  installPlugin(folders, '0.5.0', EACH_PULL_REQUEST);

  // When
  await app.comeBack();
  await app.click({ selector: 'button', name: 'Resync: Allotment' });
  await app.find({ name: 'Synced', within: rowOf('Allotment') });

  // Then
  assert.equal(copies.files()[`${PLUGIN}/${PLUGIN_SKILL}`], EACH_PULL_REQUEST);
});

// An app with the mock claude, whose MCP servers it has copied to two projects, and where the
// arguments of one, notes-db, were then changed in the first, Allotment, on the Skills page's MCP
// servers tab, and the test's folders.
async function changedServer(t: TestContext) {
  const folders = AppFolders.make(t);
  addProjects(folders, localProjects(folders, ['Allotment', 'Orchard']));
  const app = await folders.startApp({ summingClaude: true });
  const [allotment, orchard] = ['Allotment', 'Orchard'].map((name) => new ProjectCopies(folders, name));
  for (const copies of [allotment, orchard]) {
    await copies.made('mcpServers/notes-db');
    copies.setSyncedAt('mcpServers/notes-db', App.NOW - 3 * HOUR);
  }
  const config = JSON.parse(allotment.files()['.mcp.json']);
  config.mcpServers['notes-db'].args = ['tools/notes-db.js', '--read-only'];
  allotment.change('.mcp.json', JSON.stringify(config));
  await app.click(SKILLS_ROW);
  await app.click({ selector: '[role="tab"]', pattern: /^MCP servers/ });
  return { folders, app };
}
