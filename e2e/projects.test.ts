// The projects in the sidebar: New project, which adds one with an empty session, a
// project's menu, which renames and deletes it, its + and chevron, and how it shows the
// sessions in it that are unread (see app/ui/src/components/sidebar/components/
// projects-section/ and the notes in its folders); and its settings, on the page of its own that its
// menu opens, with its name, its folder and the limit on its concurrent sessions (see
// app/ui/src/components/project-page/). project-page.test.ts has the rest of that page.
import assert from 'node:assert/strict';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import type { App } from './lib/app/app.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// The sidebar's Projects section, its heading, its projects and their sessions.
const PROJECTS_SECTION = { selector: 'section[aria-label="Projects"]' };

// The menu that is open, such as a project's ⋮ menu.
const MENU = { selector: '[role="menu"]' };

// The dialog that is open, such as New project's or the one that asks before deleting a project.
const DIALOG = { selector: '[role="dialog"]' };

// Garden's own page, which Project settings opens, the name at its top, and what its open tab shows,
// such as its settings.
const PAGE = { selector: 'main section[aria-label="Garden"]' };
const HEADING = { selector: 'main h1' };
const TAB_PANEL = { selector: 'main [role="tabpanel"]' };

// The + and ⋮ at the end of Garden's row in the sidebar.
const GARDEN_ACTIONS = { selector: 'span:has(> [aria-label="New session in Garden"])' };

// Advanced, at the foot of New project and of a project's settings: its line, and the limit on
// concurrent sessions under it while expanded. The chat's text box, behind the dialog, has menus of
// its own.
const ADVANCED = { selector: ':is([role="dialog"], [role="tabpanel"]) form div:has(> button[aria-expanded])' };

// What expands it, which says the limit at its end while it's collapsed over one.
const ADVANCED_TOGGLE = { selector: ':is([role="dialog"], [role="tabpanel"]) form button[aria-expanded]' };

// The Folder field in both: its label, the path, Browse… where there is one, and its hint or what is
// wrong.
const FOLDER_FIELD = { selector: 'form div:has(> label)', pattern: /^Folder/ };

// The project's name, in its settings.
const NAME = { selector: 'main input', name: 'My project' };

// The limit on a project's concurrent sessions: its name, its radio buttons and what the one
// selected does, or what's wrong.
const LIMIT = { selector: 'div:has(> [role="radiogroup"])' };

// Its radio buttons: Unlimited, and At most with its number.
const LIMIT_RADIOS = { selector: '[role="radiogroup"]' };

// The project's Folder field in its settings, found by its example, as it holds an absolute path,
// which differs from one run to the next, and that path under the project's name, after the host's.
const FOLDER = { selector: 'main input', pattern: /my-project$/ };
const FOLDER_LINE = { selector: 'main header p > span:last-child', pattern: /floqix-e2e-/ };

// A session's row in the sidebar, by its title, which the time since its last message,
// such as "now", follows once it has one.
function sessionRow(title: string) {
  return { selector: '[data-tab-row]', pattern: new RegExp(`^${title}( |$)`) };
}

// An app with a project, Garden, holding one session, Session 1, which is open.
async function garden(t: TestContext) {
  const folders = AppFolders.make(t);
  const folder = folders.repository('garden', { 'notes.txt': 'The community garden opened in April.\n' });
  folders.sessions({ tabs: [{ id: 1, title: 'Session 1', projectId: 1 }], selectedId: 1, nextId: 2, projects: [{ id: 1, name: 'Garden', path: folder, open: true }], nextProjectId: 2 });
  const app = await folders.startApp({ claude: [new Turn().thinking().reply('The beds are watered.').lines] });
  return { app, folders };
}

// A conversation that Claude has answered in, as the app saved it.
const ANSWERED_CHAT = {
  messages: [
    { role: 'user', text: 'Water the beds', at: 1 },
    { role: 'claude', text: 'The beds are watered.', at: 2, workedMs: 1000, answerId: 'answer-1' },
  ],
  sessionId: '11111111-2222-4333-8444-555555555555',
};

// A project's folder named name, whose one skill of its own is /tend-<name>, so that a
// session's slash menu tells which folder the session works in (see folderSkillOf).
function folderWithSkill(folders: AppFolders, name: string) {
  return folders.repository(name, { [`.claude/skills/tend-${name}/SKILL.md`]: `---\nname: tend-${name}\ndescription: Tends the ${name}.\n---\n` });
}

// The name of the skill that the folder the session titled title works in gives it, as the
// session's slash menu lists it.
async function folderSkillOf(app: App, title: string) {
  await app.click(sessionRow(title));
  await app.click({ name: 'Prompt' });
  await app.type('/tend');
  await app.find({ selector: '[role="option"]', pattern: /^\/tend-/ });
  const [skill] = await app.texts({ selector: '[role="option"]', pattern: /^\/tend-/ });
  return skill.split(' ')[0];
}

// Saves folder as the folder of app's project Garden, in its settings, and goes back to the session.
async function saveGardenFolder(app: App, folder: string) {
  await openGardenSettings(app);
  // From the name to the folder, all of which Tab selects.
  await app.click(NAME);
  await app.press('Tab');
  await app.type(folder);
  await app.click({ name: 'Save' });
  await app.find({ name: 'Saved' });
  await app.press('Escape');
  await app.waitUntilGone(HEADING);
}

// Opens the menu of app's project Garden.
async function openGardenMenu(app: App) {
  await app.hover({ name: 'Toggle Garden sessions' });
  await app.click({ name: 'Project actions for Garden' });
}

// Opens the settings of app's project Garden, on the page that its menu opens on its skills.
async function openGardenSettings(app: App) {
  await openGardenMenu(app);
  await app.click({ selector: '[role="menuitem"]', pattern: /^Project settings/ });
  await app.find({ ...HEADING, name: 'Garden' });
  await app.click({ selector: 'main [role="tab"]', name: 'Settings' });
}

test("Local machine, on New project's first step, goes on to the project's name and folder", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.click({ name: 'New project' });

  // When
  await app.click({ name: 'Local machine' });
  await app.find({ name: 'Create project' });

  // Then
  Screenshots.check({ 'projects-new': await app.screenshot({ crops: [{ component: 'sidebar/components/projects-section/components/new-project-dialog', name: 'local-machine', of: [DIALOG] }, { component: 'project-folder-field', name: 'folder-empty', of: [FOLDER_FIELD] }, { component: 'common/dialog', name: 'form', of: [DIALOG] }] }) });
});

test("Advanced in New project has the limit on the project's concurrent sessions, Unlimited until you set one", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.click({ name: 'New project' });
  await app.click({ name: 'Local machine' });

  // When
  await app.click({ name: 'Advanced' });
  await app.find({ name: 'Any number can run at the same time.' });

  // Then
  Screenshots.check({ 'projects-new-advanced': await app.screenshot({ crops: [{ component: 'sidebar/components/projects-section/components/new-project-dialog', name: 'advanced-expanded', of: [DIALOG] }, { component: 'project-advanced-section', name: 'unlimited', of: [ADVANCED] }, { component: 'project-advanced-section/components/limit-radio-group', name: 'unlimited', of: [LIMIT] }] }) });
});

test('Create project asks for a name and a folder when the project has neither', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.click({ name: 'New project' });
  await app.click({ name: 'Local machine' });

  // When
  await app.click({ selector: 'button', name: 'Create project' });
  await app.find({ name: 'Give the project a name.' });

  // Then
  Screenshots.check({ 'projects-no-name': await app.screenshot({ crops: [{ component: 'sidebar/components/projects-section/components/new-project-dialog', name: 'name-missing', of: [DIALOG] }] }) });
});

test('New project says so when no folder is at the path typed in', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.click({ name: 'New project' });
  await app.click({ name: 'Local machine' });
  await app.click({ name: 'My project' });
  await app.type('Garden');
  await app.press('Tab');
  await app.type('/no-such-folder');

  // When
  await app.click({ selector: 'button', name: 'Create project' });
  await app.find({ name: "There's no folder at that path." });

  // Then
  Screenshots.check({ 'projects-no-folder': await app.screenshot({ crops: [{ component: 'sidebar/components/projects-section/components/new-project-dialog', name: 'folder-missing', of: [DIALOG] }, { component: 'project-folder-field', name: 'folder-path-not-found', of: [FOLDER_FIELD] }] }) });
});

test('Create project adds the project, with an empty session in it, and opens its page, which says where to add skills', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  const folder = folders.repository('garden', { 'notes.txt': 'The community garden opened in April.\n' });
  const app = await folders.startApp();
  await app.click({ name: 'New project' });
  await app.click({ name: 'Local machine' });
  await app.click({ name: 'My project' });
  await app.type('Garden');
  await app.press('Tab');
  await app.type(folder);

  // When
  await app.click({ selector: 'button', name: 'Create project' });
  await app.find({ name: 'Toggle Garden sessions' });
  // There's no Claude Code to ask for its MCP servers and its plugins.
  await app.waitForCount({ pattern: /^Claude Code isn't installed/, within: TAB_PANEL }, 2);

  // Then
  const crops = [
    { component: 'project-page', name: 'no-skills', of: [PAGE] },
    { component: 'project-page/components/project-skills-tab', name: 'empty', of: [TAB_PANEL] },
    { component: 'project-page/components/project-skills-tab', name: 'no-skills', of: [{ selector: 'div:has(> button)', pattern: /^No skills yet/ }] },
    { component: 'project-page/components/project-skills-tab', name: 'switch-section-said', of: [{ selector: 'section', pattern: /^Plugins/, within: TAB_PANEL }] },
  ];
  Screenshots.check({ 'projects-created': await app.screenshot({ mask: [FOLDER_LINE], crops }) });
});

test("a project's menu offers Rename, Project settings and Delete project", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);

  // When
  await openGardenMenu(app);
  await app.find({ selector: '[role="menuitem"]', pattern: /^Delete project/ });

  // Then
  Screenshots.check({ 'projects-menu': await app.screenshot({ pointing: true, crops: [{ component: 'sidebar/components/projects-section/components/project-item', name: 'menu-open', of: [{ selector: 'div:has(> [data-project-row])', pattern: /^Garden/ }, MENU] }, { component: 'project-actions', name: 'menu-open-sidebar', of: [GARDEN_ACTIONS, MENU] }] }) });
});

test("Rename in a project's menu turns its name into a field, the name selected", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);
  await openGardenMenu(app);

  // When
  await app.click({ selector: '[role="menuitem"]', pattern: /^Rename/ });
  await app.waitForFocus({ selector: 'nav input' });

  // Then
  Screenshots.check({ 'projects-renaming': await app.screenshot({ crops: [{ component: 'sidebar/components/projects-section/components/project-item', name: 'renaming', of: [{ selector: 'nav div:has(> input)' }] }] }) });
});

test("Rename in a project's menu renames it in place", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);
  await openGardenMenu(app);
  await app.click({ selector: '[role="menuitem"]', pattern: /^Rename/ });
  await app.find({ selector: 'input' });
  await app.type('Allotment');

  // When
  await app.press('Enter');
  await app.find({ name: 'Toggle Allotment sessions' });

  // Then
  Screenshots.check({ 'projects-renamed': await app.screenshot() });
});

test("Settings, on a project's page, has its name and its folder, with Advanced collapsed", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);

  // When
  await openGardenSettings(app);

  // Then
  const crops = [
    { component: 'project-page', name: 'settings', of: [PAGE] },
    { component: 'project-page', name: 'project-settings-tab-advanced-collapsed', of: [TAB_PANEL] },
    { component: 'project-advanced-section', name: 'collapsed', of: [ADVANCED] },
    { component: 'common', name: 'advanced-toggle-collapsed', of: [ADVANCED_TOGGLE] },
    { component: 'project-folder-field', name: 'folder-local', of: [FOLDER_FIELD] },
  ];
  Screenshots.check({ 'projects-settings': await app.screenshot({ mask: [FOLDER_LINE, FOLDER], crops }) });
});

test("Save, in a project's settings, keeps its new name, which shows wherever the project does, and says so", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);
  await openGardenSettings(app);
  await app.click(NAME);
  await app.press('End');
  await app.type(' by the river');

  // When
  await app.press('Enter');
  await app.find({ name: 'Saved' });

  // Then
  Screenshots.check({ 'projects-settings-saved': await app.screenshot({ mask: [FOLDER_LINE, FOLDER], crops: [{ component: 'project-page', name: 'project-settings-tab-saved', of: [TAB_PANEL] }] }) });
});

test("Advanced in a project's settings has the limit on its concurrent sessions, which typing a number sets", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);
  await openGardenSettings(app);
  await app.click({ name: 'Advanced' });

  // When
  await app.click({ name: 'Max concurrent sessions' });
  await app.type('2');
  // High enough for all of it.
  await app.resize(800, 720);

  // Then
  const crops = [
    { component: 'project-page', name: 'project-settings-tab-limit-typed', of: [TAB_PANEL] },
    { component: 'project-advanced-section', name: 'at-most', of: [ADVANCED] },
    { component: 'common', name: 'advanced-toggle-expanded', of: [ADVANCED_TOGGLE] },
    { component: 'project-advanced-section/components/limit-radio-group', name: 'at-most', of: [LIMIT] },
    { component: 'common', name: 'radio-item', of: [LIMIT_RADIOS] },
  ];
  Screenshots.check({ 'projects-settings-limit': await app.screenshot({ mask: [FOLDER_LINE, FOLDER], crops }) });
});

test("once it's saved, a project's limit shows beside Advanced in its settings", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);
  await openGardenSettings(app);
  await app.click({ name: 'Advanced' });
  await app.click({ name: 'Max concurrent sessions' });
  await app.type('2');
  await app.click({ name: 'Save' });
  await app.find({ name: 'Saved' });
  await app.press('Escape');
  await app.waitUntilGone(HEADING);

  // When
  await openGardenSettings(app);
  await app.find({ name: 'Max 2 concurrent sessions' });

  // Then
  const crops = [
    { component: 'project-page', name: 'project-settings-tab-limit-saved', of: [TAB_PANEL] },
    { component: 'project-advanced-section', name: 'collapsed-with-limit', of: [ADVANCED] },
    { component: 'common', name: 'advanced-toggle-collapsed-with-setting', of: [ADVANCED_TOGGLE] },
  ];
  Screenshots.check({ 'projects-settings-limited': await app.screenshot({ mask: [FOLDER_LINE, FOLDER], crops }) });
});

test("Save asks for the limit's number when there's none", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);
  await openGardenSettings(app);
  await app.click({ name: 'Advanced' });
  await app.click({ name: 'Max concurrent sessions' });
  await app.press('Backspace');

  // When
  await app.click({ name: 'Save' });
  await app.find({ name: 'Enter a number, 1 or more.' });
  // High enough for all of it.
  await app.resize(800, 720);

  // Then
  const crops = [
    { component: 'project-page', name: 'project-settings-tab-no-number', of: [TAB_PANEL] },
    { component: 'project-advanced-section', name: 'no-number', of: [ADVANCED] },
    { component: 'project-advanced-section/components/limit-radio-group', name: 'no-number', of: [LIMIT] },
  ];
  Screenshots.check({ 'projects-settings-no-number': await app.screenshot({ mask: [FOLDER_LINE, FOLDER], crops }) });
});

test("Save in a project's settings says so when it has no name, and when its new folder isn't there", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);
  await openGardenSettings(app);
  await app.click(NAME, { count: 2 });
  await app.press('Backspace');
  await app.click(FOLDER);
  await app.press('End');
  await app.type('/gone');

  // When
  await app.click({ name: 'Save' });
  await app.find({ name: "There's no folder at that path." });
  await app.find({ name: 'Give the project a name.' });

  // Then
  const crops = [
    { component: 'project-page', name: 'project-settings-tab-name-and-folder-wrong', of: [TAB_PANEL] },
    { component: 'project-folder-field', name: 'folder-not-there', of: [FOLDER_FIELD] },
  ];
  Screenshots.check({ 'projects-settings-folder-gone': await app.screenshot({ mask: [FOLDER_LINE, FOLDER], crops }) });
});

test("a project's new folder is for the session you haven't used yet, while the one with a conversation keeps working in the folder it had", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  const tabs = [{ id: 1, title: 'Used', projectId: 1 }, { id: 2, title: 'Unused', projectId: 1 }];
  folders.sessions({ tabs, selectedId: 2, nextId: 3, projects: [{ id: 1, name: 'Garden', path: folderWithSkill(folders, 'garden'), open: true }], nextProjectId: 2 }, { 1: ANSWERED_CHAT });
  const app = await folders.startApp({ claude: [new Turn().reply('Done.').lines] });

  // When
  await saveGardenFolder(app, folderWithSkill(folders, 'orchard'));
  const skills = [await folderSkillOf(app, 'Used'), await folderSkillOf(app, 'Unused')];

  // Then
  assert.deepEqual(skills, ['/tend-garden', '/tend-orchard']);
});

test("a session with a conversation goes on in the project's new folder once the one it had isn't there any more", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  const gone = path.join(folders.root, 'allotment');
  folders.sessions({ tabs: [{ id: 1, title: 'Used', projectId: 1 }], selectedId: 1, nextId: 2, projects: [{ id: 1, name: 'Garden', path: gone, open: true }], nextProjectId: 2 }, { 1: ANSWERED_CHAT });
  const app = await folders.startApp({ claude: [new Turn().reply('The beds are watered again.').lines] });
  await saveGardenFolder(app, folders.folder('garden'));

  // When
  await app.send('Water them again');
  const answer = { pattern: /^(The beds are watered again\.|The project's folder isn't there any more: .*)$/ };
  await app.find(answer);

  // Then
  assert.deepEqual(await app.texts(answer), ['The beds are watered again.']);
});

test('deleting a project asks first', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);
  await openGardenMenu(app);

  // When
  await app.click({ selector: '[role="menuitem"]', pattern: /^Delete project/ });
  await app.find({ name: 'Are you sure you want to delete this project?' });

  // Then
  Screenshots.check({ 'projects-delete-asks': await app.screenshot({ crops: [{ component: 'project-actions', name: 'delete-asks', of: [DIALOG] }, { component: 'common/dialog', name: 'confirm', of: [DIALOG] }] }) });
});

test('Delete in the dialog deletes the project, and the sessions in it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await garden(t);
  await openGardenMenu(app);
  await app.click({ selector: '[role="menuitem"]', pattern: /^Delete project/ });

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
  await app.click({ name: 'New session in Garden' });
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
  await app.waitUntilStill({ name: 'Prompt' });
  await app.click({ name: 'New session' });
  await app.find({ name: 'Toggle Garden sessions, 1 unread' });

  // When
  await app.click({ name: 'Toggle Garden sessions, 1 unread' });
  await app.waitUntilGone(sessionRow('Water the beds'));

  // Then
  Screenshots.check({ 'projects-unread': await app.screenshot({ crops: [{ component: 'sidebar/components/projects-section', name: 'unread-folded', of: [PROJECTS_SECTION] }, { component: 'sidebar/components/projects-section/components/project-item', name: 'folded-unread', of: [{ selector: 'div:has(> [data-project-row])', pattern: /^Garden/ }] }] }) });
});
