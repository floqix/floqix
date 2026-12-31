// Skills: the Skills page, which the sidebar's Skills row opens, with the system skills
// that come with Floqix folded away under a line, Add skills, which searches a folder for
// skill folders and adds the ones picked, the page of its own that a skill's row opens, the
// search, and Remove; its MCP servers tab, which lists the servers Claude Code has, as the
// mock claude has them, with those that come with Floqix folded away, a server's page, and
// removing a server and putting it back; its Plugins tab, which lists the plugins installed
// in Claude Code, as the mock claude has them, with those built into Claude Code folded
// away, a plugin's page, one that failed to load, disabling one, and uninstalling one; that
// none of the tabs lists what a project has of its own; the page in the narrowest window;
// and the + menu under a chat's text box, which opens the page, and installs a skill from it
// in the chat's session (see app/ui/src/components/skills-page/ and
// app/ui/src/components/claude-input/components/text-box/components/add-menu/). resync.test.ts
// has the copies of each in your projects, which the same page shows.
import assert from 'node:assert/strict';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { App } from './lib/app/app.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';

const TIMEOUT = 300_000;

// A menu that something in the chat has open.
const MENU = { selector: '[role="menu"]' };

// The centre panel beside the sidebar, with the chat or the page in its place.
const CENTRE_PANEL = { selector: 'main' };

// The centre panel, with the page or chat in it and any banner over it.
const MAIN = { selector: 'main' };

// The dialog open over the page.
const DIALOG = { selector: '[role="dialog"]' };

// The text box, with everything in it.
const TEXT_BOX = { selector: 'form:has([aria-label="Prompt"])' };

// The width of a window with room for a skill's outline, and what the skill is made of,
// beside its instructions, which the app's default one, 800 wide, hasn't: there, it has no
// outline, and what it's made of is over its instructions.
const WIDE = 1100;

// What shows a folder's absolute path, which holds the test's temporary folder, so it
// changes from one run to the next, and would show this machine's: a skill's folder on its
// page, and the lines of Add skills and Remove that name a folder. Not the lines with any
// other path: a mask paints over what's in front of it too, such as a dialog.
const PATHS = { selector: 'p, dd', pattern: /floqix-e2e-/ };

// The heading of the compost skill's page, which its row opens.
const COMPOST_PAGE = { selector: 'h1', name: 'compost' };

// The folder of the mock claude's changelog plugin, from the root of the test's folders.
const CHANGELOG = ['home', '.claude', 'plugins', 'cache', 'acme-tools', 'changelog', '0.4.0'];

// A skill's SKILL.md: its name and what it's for, then its instructions.
function skillFile(name: string, description: string, instructions: string) {
  return `---\nname: ${name}\ndescription: ${description}\n---\n\n${instructions}\n`;
}

// A folder of the garden's skills, library, as a repository of skills is laid out: the
// compost skill and the seeds skill at its top, and two copies of the rota skill, Claude
// Code's in .claude/skills and another for a plugin.
function library(folders: AppFolders) {
  folders.write(['library', 'compost', 'SKILL.md'], skillFile('compost', "Turn the garden's scraps into compost, step by step.", '# Compost\n\nLayer greens and browns.\n\n## Greens\n\nKitchen scraps and **grass cuttings**.\n\n## Browns\n\n- Dry leaves\n- Torn card'));
  folders.write(['library', 'seeds', 'SKILL.md'], skillFile('seeds', 'Keep track of which seeds are sown in which bed.', '# Seeds\n\nNote the bed and the date.'));
  folders.write(['library', '.claude', 'skills', 'rota', 'SKILL.md'], skillFile('rota', 'Draw up the hose rota for the beds.', '# Rota\n\nOne household a day.'));
  folders.write(['library', 'plugin', 'rota', 'SKILL.md'], skillFile('rota', 'Draw up the hose rota for the beds.', '# Rota\n\nOne household a day.'));
  return folders.folder('library');
}

// An app whose Add skills picks library, as its folder picker would (--pick-folder),
// with the Skills page open.
async function skillsPage(t: TestContext) {
  const folders = AppFolders.make(t);
  const app = await folders.startApp({ args: [`--pick-folder=${library(folders)}`] });
  await app.click({ selector: 'button', name: 'Skills' });
  await app.find({ name: "Skills you've added from your local machine." });
  return app;
}

// Adds the skills Add skills finds in library, as it checks them, to app's Skills page.
async function addLibrary(app: App) {
  await app.click({ selector: 'button', name: 'Add skills', nth: 0 });
  await app.click({ selector: 'button', name: 'Add 3 skills' });
  await app.waitUntilGone({ selector: 'button', name: 'Add 3 skills' });
}

// An app with the mock claude (--mock-claude), which has an MCP server in each
// state (see
// app/ui/src/components/skills-page/lib/claude-mcp-servers/mockClaudeMcpServers.main.ts), with
// the Skills page open on its MCP servers tab, once the tab lists them.
async function mcpServersTab(t: TestContext) {
  const app = await AppFolders.make(t).startApp({ summingClaude: true });
  await app.click({ selector: 'button', name: 'Skills' });
  await app.click({ selector: '[role="tab"]', pattern: /^MCP servers/ });
  await app.find({ selector: 'button', pattern: /^notes-db/ });
  return app;
}

// An app with the mock claude (--mock-claude), which has plugins of each kind (see
// app/ui/src/components/skills-page/lib/claude-plugins/mockClaudePlugins.main.ts), with the
// Skills page open on its Plugins tab, once the tab lists them. The changelog plugin is in a folder
// in the home folder, as an installed one is, which the app copies to your projects.
async function pluginsTab(t: TestContext) {
  const folders = AppFolders.make(t);
  folders.write([...CHANGELOG, 'skills', 'changelog', 'SKILL.md'], skillFile('changelog', 'Keep the changelog up to date.', '# Changelog\n\nAdd a line for each commit.'));
  const app = await folders.startApp({ summingClaude: true });
  await app.click({ selector: 'button', name: 'Skills' });
  await app.click({ selector: '[role="tab"]', name: 'Plugins' });
  await app.find({ selector: 'button', pattern: /^release-notes/ });
  return app;
}

// Removes the claude.ai Linear connector, on app's MCP servers tab, from its page, which goes
// back to the tab.
async function removeLinear(app: App) {
  await app.click({ selector: 'button', pattern: /^claude\.ai Linear/ });
  await app.click({ selector: 'button', name: 'Remove' });
  await app.click({ selector: 'button', name: 'Remove', within: { selector: '[role="alertdialog"], [role="dialog"]' } });
  await app.waitUntilGone({ selector: 'h1', name: 'claude.ai Linear' });
}

// The page that a row on the Skills page opens in the list's place, called name.
function pageOf(name: string) {
  return { selector: `main section[aria-label="${name}"]` };
}

// Opens a new chat in app, in a tab of its own, once its text box has taken the focus,
// as a new chat's does as it opens, which would close a menu opened before it.
async function newChat(app: App) {
  await app.click({ name: 'New session' });
  await app.waitForFocus({ name: 'Prompt' });
}

test("the sidebar's Skills row opens the Skills page, which says how to add skills while it has none", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();

  // When
  await app.click({ selector: 'button', name: 'Skills' });
  await app.find({ pattern: /^No skills yet\./ });

  // Then
  Screenshots.check({ 'skills-empty': await app.screenshot({ crops: [{ component: '', name: 'centre-panel-skills', of: [CENTRE_PANEL] }, { component: 'sidebar', name: 'skills-row-selected', of: [{ selector: 'nav button', name: 'Skills' }] }, { component: 'skills-page', name: 'empty', of: [MAIN] }] }) });
});

test('the line under your skills unfolds the system skills, which come with Floqix', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await skillsPage(t);

  // When
  await app.click({ selector: 'button', pattern: /system skills?$/ });
  await app.find({ name: 'They come with Floqix, and Claude has them in every session.' });

  // Then
  Screenshots.check({ 'skills-system': await app.screenshot({ crops: [{ component: 'skills-page', name: 'system-skills-open', of: [MAIN] }] }) });
});

test("a system skill's Remove is disabled, and pointing at it says why", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await skillsPage(t);
  await app.click({ selector: 'button', pattern: /system skills?$/ });
  await app.click({ selector: 'button', pattern: /^task/ });
  // So low that what the page says under the skill's buttons is below the window, as it
  // changes: its instructions, with the app's own plugin, and the path of its folder, which
  // takes more lines in one checkout than in another.
  await app.resize(800, 270);

  // When
  await app.hover({ selector: 'button', name: 'Remove' });
  await app.find({ name: "It comes with Floqix, so it can't be removed." });

  // Then
  // How long the scrollbar is changes with what's below.
  Screenshots.check({ 'skills-system-remove': await app.screenshot({ pointing: true, withoutScrollbars: true, crops: [{ component: 'skills-page/components/skill-page', name: 'system-skill', of: [MAIN] }] }) });
});

test('Add skills searches the folder picked, and lists each skill it finds once, checked', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await skillsPage(t);

  // When
  await app.click({ selector: 'button', name: 'Add skills', nth: 0 });
  await app.find({ name: 'Add skills from library' });

  // Then
  Screenshots.check({ 'skills-found': await app.screenshot({ mask: [PATHS], crops: [{ component: 'skills-page', name: 'add-skills-open', of: [MAIN, DIALOG] }, { component: 'skills-page/components/add-skills-dialog', name: 'found', of: [DIALOG] }] }) });
});

test("a skill found in several folders lists its copies, Claude Code's picked", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await skillsPage(t);
  await app.click({ selector: 'button', name: 'Add skills', nth: 0 });

  // When
  await app.click({ selector: 'button', pattern: /^2 copies/ });
  await app.find({ name: "Claude Code's" });

  // Then
  Screenshots.check({ 'skills-copies': await app.screenshot({ mask: [PATHS], crops: [{ component: 'skills-page/components/add-skills-dialog', name: 'copies-open', of: [DIALOG] }] }) });
});

test('Add puts the skills checked on the Skills page, by name', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await skillsPage(t);
  await app.click({ selector: 'button', name: 'Add skills', nth: 0 });

  // When
  await app.click({ selector: 'button', name: 'Add 3 skills' });
  await app.waitUntilGone({ selector: 'button', name: 'Add 3 skills' });

  // Then
  Screenshots.check({ 'skills-added': await app.screenshot({ crops: [{ component: 'skills-page', name: 'skills-list', of: [MAIN] }] }) });
});

test("a skill already on the page is disabled the next time Add skills finds it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await skillsPage(t);
  await addLibrary(app);

  // When
  await app.click({ selector: 'button', name: 'Add skills', nth: 0 });
  await app.find({ name: 'In your list', nth: 2 });

  // Then
  Screenshots.check({ 'skills-in-list': await app.screenshot({ mask: [PATHS], crops: [{ component: 'skills-page/components/add-skills-dialog', name: 'in-list', of: [DIALOG] }] }) });
});

test("a skill's row opens the skill on a page of its own, in the list's place, on its instructions, with their outline beside them", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await skillsPage(t);
  await app.resize(WIDE, 600);
  await addLibrary(app);

  // When
  await app.click({ selector: 'button', pattern: /^compost/ });
  await app.find(COMPOST_PAGE);

  // Then
  Screenshots.check({ 'skills-skill-page': await app.screenshot({ mask: [PATHS], crops: [{ component: 'skills-page/components/skill-page', name: 'skill-page', of: [pageOf('compost')] }] }) });
});

test("in the narrowest window, what a skill is made of is over its instructions, on its page", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await skillsPage(t);
  await app.resize(App.NARROWEST, 600);
  await addLibrary(app);

  // When
  await app.click({ selector: 'button', pattern: /^compost/ });
  await app.find(COMPOST_PAGE);

  // Then
  Screenshots.check({ 'skills-skill-page-narrow': await app.screenshot({ mask: [PATHS], crops: [{ component: 'skills-page/components/skill-page', name: 'skill-page-narrow', of: [pageOf('compost')] }] }) });
});

test("Escape goes back from a skill's page to the list, with the focus on the skill's row", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await skillsPage(t);
  await addLibrary(app);
  await app.click({ selector: 'button', pattern: /^compost/ });
  await app.find(COMPOST_PAGE);

  // When
  await app.press('Escape');
  await app.waitUntilGone(COMPOST_PAGE);
  await app.waitForFocus({ selector: 'button', pattern: /^compost/ });

  // Then
  assert.deepEqual(await app.texts({ selector: 'h1' }), ['Skills']);
});

test("Escape goes back from a skill's page with the focus outside it too, as on the sidebar's Skills row", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await skillsPage(t);
  await addLibrary(app);
  await app.click({ selector: 'button', pattern: /^compost/ });
  await app.find(COMPOST_PAGE);
  await app.click({ selector: 'nav button', name: 'Skills' });

  // When
  await app.press('Escape');
  await app.waitUntilGone(COMPOST_PAGE);

  // Then
  assert.deepEqual(await app.texts({ selector: 'h1' }), ['Skills']);
});

test("Skills, over a skill's page, goes back to the list as you left it, searched", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await skillsPage(t);
  await addLibrary(app);
  await app.click({ selector: 'button', name: 'Search skills' });
  await app.type('beds');
  await app.click({ selector: 'button', pattern: /^rota/ });
  await app.find({ selector: 'h1', name: 'rota' });

  // When
  await app.click({ selector: 'main button', name: 'Skills' });
  await app.waitUntilGone({ selector: 'h1', name: 'rota' });

  // Then
  Screenshots.check({ 'skills-back-to-search': await app.screenshot() });
});

test('in the narrowest window, what the page says of its skills goes under its search and Add skills', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await skillsPage(t);
  await addLibrary(app);

  // When
  await app.resize(App.NARROWEST, 600);

  // Then
  Screenshots.check({ 'skills-page-narrow': await app.screenshot({ crops: [{ component: 'skills-page', name: 'narrowest', of: [MAIN] }] }) });
});

test("the search finds the skills whose name or what they're for has the words typed", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await skillsPage(t);
  await addLibrary(app);
  await app.click({ selector: 'button', name: 'Search skills' });

  // When
  await app.type('beds');
  await app.waitUntilGone({ selector: 'button', pattern: /^compost/ });

  // Then
  Screenshots.check({ 'skills-search': await app.screenshot({ crops: [{ component: 'skills-page', name: 'search', of: [MAIN] }] }) });
});

test('a search that finds no skill says so and offers to clear it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await skillsPage(t);
  await addLibrary(app);
  await app.click({ selector: 'button', name: 'Search skills' });

  // When
  await app.type('tractor');
  await app.find({ name: 'No skills match.' });

  // Then
  Screenshots.check({ 'skills-search-no-match': await app.screenshot({ crops: [{ component: 'skills-page', name: 'search-no-match', of: [MAIN] }] }) });
});

test("a skill's Remove asks first, saying its folder stays where it is", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await skillsPage(t);
  // So wide that the skill's folder, whose path is masked, isn't behind the dialog.
  await app.resize(WIDE, 600);
  await addLibrary(app);
  await app.click({ selector: 'button', pattern: /^compost/ });

  // When
  await app.click({ selector: 'button', name: 'Remove' });
  await app.find({ name: 'Remove compost from Skills?' });

  // Then
  Screenshots.check({ 'skills-remove-asks': await app.screenshot({ mask: [PATHS], crops: [{ component: 'skills-page', name: 'remove-skill-asks', of: [DIALOG] }] }) });
});

test('Remove takes the skill off the list, which it goes back to', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await skillsPage(t);
  await addLibrary(app);
  await app.click({ selector: 'button', pattern: /^compost/ });
  await app.click({ selector: 'button', name: 'Remove' });

  // When
  await app.click({ selector: 'button', name: 'Remove', within: { selector: '[role="alertdialog"], [role="dialog"]' } });
  await app.waitUntilGone({ selector: 'button', pattern: /^compost/ });

  // Then
  Screenshots.check({ 'skills-removed': await app.screenshot() });
});

test("a project's own skills aren't listed beside those you've added, whose rows say that its copies are synced", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  folders.write(['garden', '.claude', 'skills', 'rota', 'SKILL.md'], skillFile('rota', 'Draw up the hose rota for the beds.', '# Rota\n\nOne household a day.'));
  folders.write(['garden', '.claude', 'skills', 'beds', 'SKILL.md'], skillFile('beds', 'Plan which crop goes in which bed this year.', '# Beds\n\nRotate the crops.'));
  folders.sessions({
    tabs: [{ id: 1, title: 'Session 1' }],
    selectedId: 1,
    nextId: 2,
    projects: [{ id: 1, name: 'Garden', path: folders.folder('garden'), open: true }],
    nextProjectId: 2,
    hosts: [],
    nextHostId: 1,
  });
  const skills = ['compost', 'seeds'].map((name) => path.join(library(folders), name));
  folders.write(['data', 'skills.json'], JSON.stringify({ skills }));
  const app = await folders.startApp();

  // When
  await app.click({ selector: 'button', name: 'Skills' });
  await app.waitForCount({ name: 'Synced' }, 2);

  // Then
  Screenshots.check({ 'skills-without-project-skills': await app.screenshot() });
});

test("the MCP servers tab says it can't ask Claude Code for its servers where it isn't installed", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.click({ selector: 'button', name: 'Skills' });

  // When
  await app.click({ selector: '[role="tab"]', pattern: /^MCP servers/ });
  await app.find({ name: "Claude Code isn't installed, so Floqix can't ask it for its MCP servers." });

  // Then
  Screenshots.check({ 'skills-mcp-no-claude': await app.screenshot({ crops: [{ component: 'skills-page', name: 'mcp-servers-no-claude', of: [MAIN] }] }) });
});

test("the MCP servers tab lists the servers Claude has in every session, but no folder's own, each with its tools or what stops it, and marks the tab", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ summingClaude: true });
  await app.click({ selector: 'button', name: 'Skills' });

  // When
  await app.click({ selector: '[role="tab"]', pattern: /^MCP servers/ });
  await app.find({ selector: 'button', pattern: /^notes-db/ });

  // Then
  Screenshots.check({ 'skills-mcp-servers': await app.screenshot({ crops: [{ component: 'skills-page', name: 'mcp-servers', of: [MAIN] }] }) });
});

test("an MCP server's row opens its page, with Check again for one that failed to connect", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await mcpServersTab(t);

  // When
  await app.click({ selector: 'button', pattern: /^notes-db/ });
  await app.find({ name: 'Check again' });

  // Then
  Screenshots.check({ 'skills-mcp-page': await app.screenshot({ crops: [{ component: 'skills-page', name: 'mcp-server-page', of: [MAIN] }] }) });
});

test("an MCP server's Remove asks first, saying what removing a claude.ai connector does", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await mcpServersTab(t);
  await app.click({ selector: 'button', pattern: /^claude\.ai Linear/ });

  // When
  await app.click({ selector: 'button', name: 'Remove' });
  await app.find({ name: 'Remove claude.ai Linear from Claude Code?' });

  // Then
  Screenshots.check({ 'skills-mcp-remove-asks': await app.screenshot({ crops: [{ component: 'skills-page', name: 'remove-mcp-server-asks', of: [DIALOG] }] }) });
});

test('a claude.ai connector removed folds away under a line after your MCP servers', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await mcpServersTab(t);
  await removeLinear(app);

  // When
  await app.click({ selector: 'button', pattern: /removed MCP servers?$/ });
  await app.find({ selector: 'button', pattern: /^claude\.ai Linear/ });

  // Then
  Screenshots.check({ 'skills-mcp-removed': await app.screenshot({ crops: [{ component: 'skills-page', name: 'mcp-servers-removed', of: [MAIN] }] }) });
});

test("a removed MCP server's page has Put back", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await mcpServersTab(t);
  await removeLinear(app);
  await app.click({ selector: 'button', pattern: /removed MCP servers?$/ });

  // When
  await app.click({ selector: 'button', pattern: /^claude\.ai Linear/ });
  await app.find({ name: 'Put back' });

  // Then
  Screenshots.check({ 'skills-mcp-removed-page': await app.screenshot({ crops: [{ component: 'skills-page', name: 'mcp-server-page-removed', of: [MAIN] }] }) });
});

test('Put back puts a removed MCP server back among yours', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await mcpServersTab(t);
  await removeLinear(app);
  await app.click({ selector: 'button', pattern: /removed MCP servers?$/ });
  await app.click({ selector: 'button', pattern: /^claude\.ai Linear/ });

  // When
  await app.click({ selector: 'button', name: 'Put back' });
  await app.waitUntilGone({ selector: 'button', name: 'Put back' });
  await app.press('Escape');
  await app.find({ selector: 'button', pattern: /^claude\.ai Linear/ });

  // Then
  Screenshots.check({ 'skills-mcp-servers': await app.screenshot() });
});

test('the line under your MCP servers unfolds those that come with Floqix', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await mcpServersTab(t);

  // When
  await app.click({ selector: 'button', pattern: /system MCP servers?$/ });
  await app.find({ selector: 'button', pattern: /^floqix/ });

  // Then
  Screenshots.check({ 'skills-mcp-system': await app.screenshot({ crops: [{ component: 'skills-page', name: 'mcp-servers-system', of: [MAIN] }] }) });
});

test("the page of an MCP server that comes with Floqix says what it's for, and can't be removed", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await mcpServersTab(t);
  await app.click({ selector: 'button', pattern: /system MCP servers?$/ });

  // When
  await app.click({ selector: 'button', pattern: /^floqix/ });
  await app.find({ selector: 'h1', name: 'floqix' });

  // Then
  Screenshots.check({ 'skills-mcp-system-page': await app.screenshot({ crops: [{ component: 'skills-page', name: 'mcp-server-page-system', of: [MAIN] }] }) });
});

test("the Plugins tab says it can't ask Claude Code for its plugins where it isn't installed", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.click({ selector: 'button', name: 'Skills' });

  // When
  await app.click({ selector: '[role="tab"]', name: 'Plugins' });
  await app.find({ name: "Claude Code isn't installed, so Floqix can't ask it for its plugins." });

  // Then
  Screenshots.check({ 'skills-plugins-no-claude': await app.screenshot({ crops: [{ component: 'skills-page', name: 'plugins-no-claude', of: [MAIN] }] }) });
});

test("the Plugins tab lists the plugins installed in Claude Code, but no project's own, each enabled, disabled or failed, with the built-in ones folded away", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ summingClaude: true });
  await app.click({ selector: 'button', name: 'Skills' });

  // When
  await app.click({ selector: '[role="tab"]', name: 'Plugins' });
  await app.find({ selector: 'button', pattern: /^release-notes/ });

  // Then
  Screenshots.check({ 'skills-plugins': await app.screenshot({ crops: [{ component: 'skills-page', name: 'plugins', of: [MAIN] }] }) });
});

test("a plugin's row opens its page, with what it gives Claude, and a managed one can't be changed", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await pluginsTab(t);
  // High enough for all of it.
  await app.resize(800, 860);

  // When
  await app.click({ selector: 'button', pattern: /^release-notes/ });
  await app.find({ name: 'Subagents (1)' });

  // Then
  Screenshots.check({ 'skills-plugin-page': await app.screenshot({ crops: [{ component: 'skills-page', name: 'plugin-page-managed', of: [MAIN] }] }) });
});

test("the page of a plugin that Claude Code couldn't load says why", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await pluginsTab(t);

  // When
  await app.click({ selector: 'button', pattern: /^changelog/ });
  await app.find({ name: 'Hook load failed: JSON Parse error: Unexpected EOF' });

  // Then
  Screenshots.check({ 'skills-plugin-failed': await app.screenshot({ crops: [{ component: 'skills-page', name: 'plugin-page-failed', of: [MAIN] }] }) });
});

test("a plugin's Disable has Claude Code no longer load it, and its page then offers Enable", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await pluginsTab(t);
  await app.click({ selector: 'button', pattern: /^code-review/ });

  // When
  await app.click({ selector: 'button', name: 'Disable' });
  await app.find({ selector: 'button', name: 'Enable' });

  // Then
  Screenshots.check({ 'skills-plugin-disabled': await app.screenshot({ crops: [{ component: 'skills-page', name: 'plugin-page-disabled', of: [MAIN] }] }) });
});

test('the row of a plugin that you disabled on its page says Disabled', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await pluginsTab(t);
  await app.click({ selector: 'button', pattern: /^code-review/ });
  await app.click({ selector: 'button', name: 'Disable' });
  await app.find({ selector: 'button', name: 'Enable' });

  // When
  await app.click({ selector: 'main button', name: 'Plugins' });
  await app.waitUntilGone({ selector: 'h1', name: 'code-review' });

  // Then
  assert.match((await app.find({ selector: 'button', pattern: /^code-review/ })).text, /Disabled$/);
});

test("a plugin's Uninstall asks first, saying what it does", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await pluginsTab(t);
  await app.click({ selector: 'button', pattern: /^changelog/ });

  // When
  await app.click({ selector: 'button', name: 'Uninstall' });
  await app.find({ name: 'Uninstall changelog?' });

  // Then
  Screenshots.check({ 'skills-plugin-uninstall-asks': await app.screenshot({ crops: [{ component: 'skills-page', name: 'uninstall-plugin-asks', of: [DIALOG] }] }) });
});

test("a plugin's Uninstall takes it off the list, which it goes back to", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await pluginsTab(t);
  await app.click({ selector: 'button', pattern: /^github/ });
  await app.click({ selector: 'button', name: 'Uninstall' });

  // When
  await app.click({ selector: 'button', name: 'Uninstall', within: { selector: '[role="alertdialog"], [role="dialog"]' } });
  await app.waitUntilGone({ selector: 'button', pattern: /^github/ });

  // Then
  Screenshots.check({ 'skills-plugin-uninstalled': await app.screenshot() });
});

test('the line under your plugins unfolds those built into Claude Code', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await pluginsTab(t);
  // High enough for all of them.
  await app.resize(800, 720);

  // When
  await app.click({ selector: 'button', pattern: /built-in plugins?$/ });
  await app.find({ selector: 'button', pattern: /^Spinner verbs/ });

  // Then
  Screenshots.check({ 'skills-plugin-built-in': await app.screenshot({ crops: [{ component: 'skills-page', name: 'plugins-built-in', of: [MAIN] }] }) });
});

test('the page of a plugin built into Claude Code has no Uninstall', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await pluginsTab(t);
  await app.click({ selector: 'button', pattern: /built-in plugins?$/ });

  // When
  await app.click({ selector: 'button', pattern: /^Spinner verbs/ });
  await app.find({ selector: 'h1', name: 'Spinner verbs' });

  // Then
  Screenshots.check({ 'skills-plugin-built-in-page': await app.screenshot({ crops: [{ component: 'skills-page', name: 'plugin-page-built-in', of: [MAIN] }] }) });
});

test("the + opens a menu that attaches files or installs skills, on the local machine", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.waitForFocus({ name: 'Prompt' });

  // When
  await app.click({ name: 'Add files or skills' });
  await app.find({ selector: '[role="menuitem"]', pattern: /^Skills/ });

  // Then
  Screenshots.check({ 'skills-add-menu': await app.screenshot({ crops: [{ component: 'claude-input/components/text-box/components/add-menu', name: 'open', of: [MENU, TEXT_BOX] }] }) });
});

test("the + menu's Skills says to add some while the Skills page has none", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.waitForFocus({ name: 'Prompt' });
  await app.click({ name: 'Add files or skills' });

  // When
  await app.click({ selector: '[role="menuitem"]', pattern: /^Skills/ });
  await app.find({ selector: 'button', name: 'Open Skills' });

  // Then
  Screenshots.check({ 'skills-menu-empty': await app.screenshot({ crops: [{ component: 'claude-input/components/text-box/components/add-menu/components/skill-list', name: 'empty', of: [MENU] }] }) });
});

test('the + menu is gone once you come back to the chat from the page it opened', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.waitForFocus({ name: 'Prompt' });
  await app.click({ name: 'Add files or skills' });
  await app.click({ selector: '[role="menuitem"]', pattern: /^Skills/ });
  await app.find({ selector: 'button', name: 'Open Skills' });
  // The page then opens while the menu is still fading out.
  await app.slowAnimations();
  await app.click({ selector: 'button', name: 'Open Skills' });
  await app.find({ selector: 'h1', name: 'Skills' });

  // When
  await app.click({ selector: 'nav button', pattern: /^Session 1/ });
  await app.find({ name: 'Prompt' });

  // Then
  assert.deepEqual(await app.texts(MENU), []);
});

test("the + menu's Skills lists the Skills page's skills, to install in the chat's session", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await skillsPage(t);
  await addLibrary(app);
  await newChat(app);
  await app.click({ name: 'Add files or skills' });

  // When
  await app.click({ selector: '[role="menuitem"]', pattern: /^Skills/ });
  await app.find({ selector: '[role="option"]', pattern: /^compost/ });

  // Then
  Screenshots.check({ 'skills-menu': await app.screenshot({ crops: [{ component: 'claude-input/components/text-box/components/add-menu/components/skill-list', name: 'all-skills', of: [MENU] }] }) });
});

test("a search in the + menu's Skills that finds none says so", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await skillsPage(t);
  await addLibrary(app);
  await newChat(app);
  await app.click({ name: 'Add files or skills' });
  await app.click({ selector: '[role="menuitem"]', pattern: /^Skills/ });
  await app.find({ selector: '[role="option"]', pattern: /^compost/ });

  // When
  await app.type('tractor');
  await app.find({ pattern: /^No skills match/ });

  // Then
  Screenshots.check({ 'skills-menu-no-match': await app.screenshot({ crops: [{ component: 'claude-input/components/text-box/components/add-menu/components/skill-list', name: 'search-no-match', of: [MENU] }] }) });
});

test("a skill picked in the + menu's list is checked there, and the list stays open to pick another", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await skillsPage(t);
  await addLibrary(app);
  await newChat(app);
  await app.click({ name: 'Add files or skills' });
  await app.click({ selector: '[role="menuitem"]', pattern: /^Skills/ });

  // When
  await app.click({ selector: '[role="option"]', pattern: /^compost/ });
  await app.find({ selector: '[role="option"][aria-checked="true"]', pattern: /^compost/ });
  // On to the next skill, as the row under the keyboard says Uninstall in place of its check.
  await app.press('ArrowDown');
  await app.find({ selector: '[role="option"][aria-selected="true"]', pattern: /^rota/ });

  // Then
  Screenshots.check({ 'skills-menu-installed': await app.screenshot({ crops: [{ component: 'claude-input/components/text-box/components/add-menu/components/skill-list', name: 'one-installed', of: [MENU] }] }) });
});

test('a skill picked in the + menu is installed in the session, and a pill after the + counts it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await skillsPage(t);
  await addLibrary(app);
  await newChat(app);
  await app.click({ name: 'Add files or skills' });
  await app.click({ selector: '[role="menuitem"]', pattern: /^Skills/ });

  // When
  await app.click({ selector: '[role="option"]', pattern: /^compost/ });
  // The list stays open, with the skill checked.
  await app.find({ selector: '[role="option"][aria-checked="true"]', pattern: /^compost/ });
  await app.press('Escape');
  await app.press('Escape');
  await app.find({ name: '1 skill installed in this session' });

  // Then
  Screenshots.check({ 'skills-installed': await app.screenshot({ crops: [{ component: 'claude-input/components/text-box/components/add-menu', name: 'skills-pill-one', of: [{ selector: 'button', name: '1 skill installed in this session' }] }] }) });
});
