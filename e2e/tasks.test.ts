// Tasks, which you write down for Claude: the sidebar's Tasks row, under Projects, which
// stays in view however many sessions there are; the Tasks page it opens, a table with a
// row to each task, which you drag into another order, and which fits in the narrowest
// window; the column headers, which sort the rows instead until a third click, and the
// resize handles between them, which resize the columns; a row's cells, which change a
// task's status from a menu, and the ⋮ at its end, whose menu edits the task, marks it as
// done or deletes it; Group by; Show, which picks the statuses shown, all but Done at
// first; the bar that comes up for the rows selected, which changes or deletes them; the
// last row, which adds tasks by name; New task, which opens a page to write a task on,
// where nothing is a task until Create task, which asks for a name first, and what you've
// written stays until you create it or cancel; a task's page, which opens ready to type
// on at the end of its description, keeps what you type and goes back to the Tasks page,
// as you left it, as you do from a session; the skills, MCP servers and plugins that a
// task's project gives Claude, by name under it on either page until Claude has started on
// the task, each with a card, which for a skill adds it to the description; the images you
// paste, drop or pick on either page, which go to Claude with the task; and a task set to
// To do, from that menu or with Start, which its row, its page and the bar have while it
// has no status, or created there with Create and start, which Claude picks up in a
// session of its own, setting its status as it goes, and which Open, in the task's row,
// and Open session, on its page, open; and the tasks that Claude works with from a chat:
// one it creates, whose page says which chat it came from; one it changes, whose page shows
// that while it's open, and says the same; and those it deletes, once you've allowed it on
// the card that lists them (see app/ui/src/components/tasks-page/,
// app/ui/src/components/task-page/, app/ui/src/components/task-editor/ and NewTaskPage in
// app/ui/src/components/, and their notes).
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { App } from './lib/app/app.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import type { AppOptions } from './lib/interfaces/AppOptions.ts';
import { RampImage } from './lib/rampImage.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';
import type { FilesByPath } from './lib/interfaces/FilesByPath.ts';

const TIMEOUT = 300_000;

// The permission prompt, in the text box's place.
const PERMISSION_PROMPT = { selector: '[aria-label="Permission prompt"]:not(aside *)' };

// The centre panel beside the sidebar, with the chat or the page in its place.
const CENTRE_PANEL = { selector: 'main' };

// The sidebar, all of it.
const SIDEBAR = { selector: 'nav[aria-label="Sidebar"]' };

// The Tasks page as a whole: its header, its toolbar and its table.
const WHOLE_TASKS_PAGE = { selector: 'div:has(> div > .centre-column > header)' };

// The Tasks page's header: its title, the line under it, the search and New task.
const TASKS_HEADER = { selector: 'header:has(h1)' };

// Group by, over the table.
const GROUP_BY = { selector: 'button', name: 'Group by' };

// The menu open on the page, such as a cell's, the ⋮'s or Show's.
const MENU = { selector: '[role="menu"]' };

// The dialog or card open over the page, such as one that asks before deleting, a pill's card or an image shown large.
const DIALOG = { selector: '[role="dialog"]' };

// The button in T-1's Status cell that opens its menu of statuses.
const STATUS_T1 = { selector: 'button', pattern: /^Status of T-1:/ };

// The buttons in T-1's Priority and Project cells that open their menus.
const PRIORITY_T1 = { selector: 'button', pattern: /^Priority of T-1:/ };
const PROJECT_T1 = { selector: 'button', pattern: /^Project of T-1:/ };

// The bar's Status, Priority and Project, whose menus change every task selected.
const BAR_STATUS = { selector: 'button', name: 'Set the status of the selected tasks' };
const BAR_PRIORITY = { selector: 'button', name: 'Set the priority of the selected tasks' };
const BAR_PROJECT = { selector: 'button', name: 'Move the selected tasks to a project' };

// The table's column headers.
const COLUMN_HEADERS = { selector: 'thead' };

// The Tasks page's table.
const TABLE = { selector: 'table' };

// The tooltip that shows over what the pointer is on.
const TOOLTIP = { selector: '[data-radix-popper-content-wrapper]' };

// What a task is written in, on its page and on New task's: the bar with Tasks, its name, project, description and foot.
const TASK_EDITOR = { selector: 'div[tabindex="-1"]:has(input[aria-label="Name"])' };

// The line over a task's name that says Claude created or changed it, and in which session.
const BY_CLAUDE = { selector: 'p', pattern: /by Claude in/ };

// Saved, at the top right of a task's page.
const SAVED = { selector: '[role="status"]', name: 'Saved' };

// The list of the skills a task's description names, under it.
const NAMED_SKILLS = { selector: 'div', pattern: /^Named skills/ };

// A task's Project, with what that project gives Claude under it.
const PROJECT_FIELD = { selector: 'div', pattern: /^Project\b/ };

// The names of the skills, MCP servers and plugins a task's project gives Claude, a row to each kind.
const CUSTOMIZATION_ROWS = { selector: 'div:has(> [role="group"])' };

// A task's description, with what it says while empty.
const DESCRIPTION_AREA = { selector: 'div:has(> [role="textbox"][aria-label="Description"])' };

// The chips in a task's description, one for each skill it names.
const SKILL_CHIPS = { selector: '[role="textbox"][aria-label="Description"] [data-skill]' };

// The menu of skills that a slash in the description opens.
const SKILL_MENU = { selector: 'div:has(> [role="listbox"][aria-label="Skills"])' };

// The page New task opens, with its Cancel, Create and start and Create task.
const NEW_TASK_PAGE = { selector: 'form:has(input[aria-label="Name"])' };

// The sidebar's Tasks row, and the Tasks page it opens.
const TASKS_ROW = { selector: 'nav button', name: 'Tasks' };
const TASKS_PAGE = { selector: 'h1', name: 'Tasks' };

// The Tasks page's New task, at its top, and the button over a task's page, and over the
// page New task opens, that goes back.
const NEW_TASK = { selector: 'header button', name: 'New task' };
const BACK = { selector: 'main button', name: 'Tasks' };

// Both of those pages' fields.
const NAME = { selector: 'input', name: 'Name' };
const DESCRIPTION = { selector: '[role="textbox"]', name: 'Description' };
// What the list of a task's skills says once it has tried to read them: that it couldn't,
// with no claude to ask, or, with the mock claude, that the task names none. A screenshot
// waits for it, as how long that takes changes from one run to the next, and so does a click
// on a button at the page's foot, such as the + or Create task: what the page then says of the
// skills its project gives Claude can take a second line, which moves the foot down.
const SKILLS_READ = /^(Couldn't read the skills Claude has|None named yet)/;

// The button that creates a task, on the page New task opens and in the table's last row,
// of which only one shows at a time.
const CREATE_TASK = { selector: 'button', name: 'Create task' };

// The table's last row, which adds a task by its name, and the field it turns into.
const ADD_BY_NAME = { selector: 'button', name: 'Add a task by name' };
const ROW_NAME = { selector: 'input', name: "New task's name" };

// The bar that comes up for the rows selected.
const SELECTION_BAR = { selector: '[role="toolbar"]', name: 'Selected tasks' };

// Start, in the bar and on a task's page, and what it turns into there once a session works
// on the task. In a task's row, it goes by the task's ID too, such as "Start T-1".
const START = { selector: 'button', name: 'Start' };
const OPEN_SESSION = { selector: 'button', name: 'Open session' };

// A task's row in the table, by its name.
function taskRow(name: string) {
  return { selector: 'tr', pattern: new RegExp(name) };
}

// The resize handle on the edge between two column headers, Project's and Status's, and how
// far the tests drag it: no further than Status can make room for by itself, so that
// putting those two columns back to their default widths puts back the whole table.
const RESIZE_HANDLE = { selector: '.cursor-col-resize', within: { selector: 'th', name: 'Project' } };
const RESIZE_BY = { x: 30, y: 0 };

// How far the tests drag the last of three rows, two rows up, which is to the top.
const TO_THE_TOP = { x: 0, y: -80 };

// How far a drag takes a row to a place between two others.
const HALFWAY_UP = { x: 0, y: -50 };

// Name's column header, which sorts the tasks by their names: neither from A to Z nor from
// Z to A are they in the order they were created.
const NAME_HEADER = { selector: 'th button', name: 'Name' };

// The ⋮ at the end of T-1's row, and an item of the menu it opens, by its words.
const ROW_MENU = { selector: 'button', name: 'Actions for T-1' };
function menuItem(name: string) {
  return { selector: '[role="menuitem"]', name };
}

// One of the choices in a menu that picks one, such as a cell's, by its words.
function choice(name: string) {
  return { selector: '[role="menuitemradio"]', name };
}

// Show, over the table, and one of the statuses in the menu it opens, whose name goes on to
// say how many tasks are at it.
const SHOW = { selector: 'button', pattern: /^Show statuses:/ };
function shownStatus(name: string) {
  return { selector: '[role="menuitemcheckbox"]', pattern: new RegExp(`^${name}`) };
}

// A task's name in its row, which opens its page.
function taskName(name: string) {
  return { selector: 'td button', name };
}

// The button in a task's row, by the task's ID, that opens the session Claude picked it up
// in. Its name goes on to say what Claude is doing there.
function openInRow(id: string) {
  return { selector: 'button', pattern: new RegExp(`^Open the session on ${id}:`) };
}

// A task's ID in its row, which nothing opens from, so a click on it is one on the row.
function taskId(id: string) {
  return { selector: 'td', name: id };
}

// A session's row in the sidebar, by its title.
function sessionRow(title: string) {
  return { selector: '[data-tab-row]', pattern: new RegExp(`^${title}( |$)`) };
}

// A day before the tests' clock (see App.NOW), as a task saved then has it.
function daysBefore(days: number) {
  return App.NOW - days * 86_400_000;
}

// The folders of an app with a project, Garden, holding Session 1, which is open, and the
// other sessions given (sessions), and the tasks given (tasks). The project's folder holds
// files beside its notes, each by its path in it.
function garden(t: TestContext, tasks: object[] = [], sessions: object[] = [], files: FilesByPath = {}) {
  const folders = AppFolders.make(t);
  const folder = folders.repository('garden', { 'notes.txt': 'The community garden opened in April.\n', ...files });
  folders.sessions({
    tabs: [{ id: 1, title: 'Session 1', projectId: 1 }, ...sessions],
    selectedId: 1,
    nextId: sessions.length + 2,
    projects: [{ id: 1, name: 'Garden', path: folder, open: true }],
    nextProjectId: 2,
    tasks,
    nextTaskId: tasks.length + 1,
  });
  return folders;
}

// Three tasks, two for Garden and one in no project, each at a status and a priority of
// its own, made a week, four days and two days before the tests' clock.
const GARDEN_TASKS = [
  {
    id: 1,
    name: 'Water the new beds',
    description: 'The beds by the shed were planted on Monday. Water each one until the soil is damp all the way down.',
    projectId: 1,
    status: 'none',
    priority: 'high',
    createdAt: daysBefore(7),
  },
  {
    id: 2,
    name: 'Find a compost supplier',
    description: 'List three suppliers within ten miles, with what each charges.',
    projectId: null,
    status: 'doing',
    priority: 'medium',
    createdAt: daysBefore(4),
  },
  { id: 3, name: "Fix the shed's door", description: '', projectId: 1, status: 'review', priority: 'low', createdAt: daysBefore(2) },
];

// The session Claude picked T-3 up in, whose last message you sent three hours before the
// tests' clock, and whose answer, a minute later, you haven't opened.
const DOOR_SESSION = {
  id: 2,
  title: "Fix the shed's door",
  projectId: 1,
  renamed: true,
  taskId: 3,
  lastMessageAt: App.NOW - 180 * 60_000,
  answeredAt: App.NOW - 179 * 60_000,
  unseen: true,
};

// The session Claude works on T-2 in, which has nothing new.
const COMPOST_SESSION = { id: 2, title: 'Find a compost supplier', projectId: 1, renamed: true, taskId: 2, lastMessageAt: App.NOW - 180 * 60_000 };

// The file of a project's skill named name, whose description is description, by its path
// in the project's folder.
function skillFile(name: string, description: string) {
  return { [`.claude/skills/${name}/SKILL.md`]: `---\nname: ${name}\ndescription: ${description}\n---\n` };
}

// The files that give Garden two skills, an MCP server, and the mock claude's plugin, which
// brings one of each (see "The mock claude" in app/ui/src/components/claude-input/CLAUDE.md).
const GARDEN_CUSTOMIZATIONS = {
  ...skillFile('order-seeds', 'Orders the seeds for next season, from what grew well in this one.'),
  ...skillFile('water-beds', 'Waters the beds that need it, driest first, and says how much each took.'),
  '.mcp.json': JSON.stringify({ mcpServers: { 'soil-sensors': { command: 'node', args: ['tools/soil-sensors.mjs'] } } }),
  '.claude/settings.json': JSON.stringify({ enabledPlugins: { 'garden@community': true } }),
};

// The line beside a task's project that counts those, and folds their names away, and one
// of the names under it, whose card has a button that adds a skill to the description.
const GARDEN_COUNTS = { selector: 'button', name: '3 skills · 2 MCP servers · 1 plugin' };
const ADD_SKILL = { selector: '[role="dialog"] button', name: 'Add to the description' };
function pill(name: string) {
  return { selector: '[role="group"] button', name };
}

// The page of T-1, a task for Garden that Claude hasn't started on, in an app whose mock
// claude says that Garden has the skills, MCP servers and plugin above.
async function wateringTask(t: TestContext): Promise<App> {
  const app = await garden(t, GARDEN_TASKS, [], GARDEN_CUSTOMIZATIONS).startApp({ summingClaude: true });
  await app.click(TASKS_ROW);
  await app.click(taskName('Water the new beds'));
  await app.waitForFocus(DESCRIPTION);
  await app.find(GARDEN_COUNTS);
  return app;
}

// An app with Garden, as above, and its three tasks, started as options say (see
// AppOptions), with the Tasks page open.
async function gardenTasks(t: TestContext, options: AppOptions = {}): Promise<App> {
  const app = await garden(t, GARDEN_TASKS).startApp(options);
  await app.click(TASKS_ROW);
  await app.find(TASKS_PAGE);
  return app;
}

// The tile of the image named name, on a task's page.
function imageTile(name: string) {
  return { selector: 'button', name: `Open ${name}` };
}

// Opens the page New task opens, from anywhere in app, and writes a task for Garden on it, ready
// for a click on Create task.
async function writeTask(app: App) {
  await app.click(TASKS_ROW);
  await app.click(NEW_TASK);
  await app.waitForFocus(NAME);
  await app.type('Water the new beds');
  await app.press('Enter');
  await app.waitForFocus(DESCRIPTION);
  await app.type('The beds by the shed were planted on Monday. Water each one until the soil is damp all the way down.');
  await app.click({ selector: 'button', name: 'No project' });
  await app.click({ selector: '[role="menuitemradio"]', name: 'Garden' });
  await app.waitUntilGone({ selector: '[role="menu"]' });
  await app.find({ pattern: SKILLS_READ });
}

// Claude working on T-1 once it has picked it up: it reads the garden's notes, sets the
// task's status to Review, and says what it did.
const WATERING = new Turn()
  .call('read-1', 'Read', { file_path: 'notes.txt' })
  .result('read-1', 'The community garden opened in April.')
  .setTaskStatus('status-1', 'request-1', 'Review')
  .reply('I watered each bed by the shed until the soil was damp all the way down.').lines;

// Claude creating a task, T-1, for what it came across while it did something else, which it
// leaves to the session's own project.
const CREATING = new Turn()
  .call('read-1', 'Read', { file_path: 'notes.txt' })
  .result('read-1', 'The community garden opened in April.')
  .createTask('task-1', 'request-1', { name: 'Order more straw', description: 'Three bales are left, and the beds take twelve. Ask the farm on Mill Lane first.' })
  .reply('The beds are mulched. There is little straw left, so I created a task to order more.').lines;

// An app with Garden, as above, whose open session, named after the message sent there, has
// had Claude create that task.
async function withCreatedTask(t: TestContext): Promise<App> {
  const app = await garden(t).startApp({ claude: [CREATING] });
  await app.send('Mulch the beds with straw');
  await app.find({ name: 'Worked for 2s' });
  return app;
}

// Claude changing T-1, which had no description, while it does something else, once there has
// been time to open the task's page.
const CHANGING = new Turn()
  .call('read-1', 'Read', { file_path: 'notes.txt' })
  .result('read-1', 'The community garden opened in April.')
  .wait(3_000)
  .updateTask('task-1', 'request-1', 'Order straw', { name: 'Order twelve bales of straw', description: 'Three bales are left, and the beds take twelve. Ask the farm on Mill Lane first.' })
  .reply('The beds are mulched. There is little straw left, so I added how much to order to its task.').lines;

// The row at the end of the conversation while Claude works, which never holds still: its
// dots beat, a band of light sweeps its words, and its timer counts.
const THINKING_ROW = { selector: 'div:has(> span > .thinking-lattice)' };

// Claude's request to delete T-1 and T-3, as claude sends one for a tool that only you may
// answer for (see DeleteTasksTool in app/ui/src/lib/app-mcp-server/), and a turn in which
// Claude makes it and, allowed, goes on.
const UNWANTED = { ids: ['T-1', 'T-3'] };
const ASK_DELETE = { tool_name: 'mcp__floqix__delete_tasks', display_name: 'floqix - Delete tasks (MCP)', input: UNWANTED, requires_user_interaction: true, tool_use_id: 'delete-1' };
const DELETING = new Turn()
  .call('delete-1', 'mcp__floqix__delete_tasks', UNWANTED)
  .ask('ask-1', ASK_DELETE)
  .result('delete-1', "Deleted 2 tasks:\nT-1: Water the new beds\nT-3: Fix the shed's door")
  .reply('Both are gone, so the compost is all that is left to do.').lines;

// Has Claude ask, in app, to delete those two.
async function askToDelete(app: App) {
  await app.send('The shed and its beds are going, so delete their tasks');
  await app.find({ name: 'Do you want to delete these 2 tasks?' });
}

// Opens that task's page, from the Tasks page.
async function openCreatedTask(app: App) {
  await app.click(TASKS_ROW);
  await app.click(taskName('Order more straw'));
  await app.find({ pattern: SKILLS_READ });
}

// Sets T-1, at No status, to To do, from its menu, where To do also says what Claude does.
async function setToDo(app: App) {
  await app.click({ selector: 'button', name: 'Status of T-1: No status' });
  await app.click({ selector: '[role="menuitemradio"]', pattern: /^To do/ });
}

// Deletes the session on T-2 from its row in the sidebar, and moves the pointer off it.
async function deleteCompostSession(app: App) {
  await app.hover(sessionRow('Find a compost supplier'));
  await app.click({ name: 'Delete session', within: sessionRow('Find a compost supplier') });
  await app.click({ selector: 'button', name: 'Delete' });
  await app.waitUntilGone(sessionRow('Find a compost supplier'));
}

// Widens the window so that the Tasks page's table shows every column, and waits until it
// has: ID is hidden in a narrower one. An edge dragged any sooner may be missed, as the
// table still moves it, or start from the narrower table's widths.
async function showEveryColumn(app: App) {
  await app.resize(1000, 600);
  await app.find({ selector: 'th', name: 'ID' });
}

// Points at the row of the task named name, which shows its checkbox, and selects it.
async function selectTask(app: App, name: string, id: string) {
  await app.hover(taskRow(name));
  await app.click({ selector: '[role="checkbox"]', name: `Select ${id}` });
}

test('Tasks, with Hosts under it, stays right over Skills when there are more sessions than fit in the sidebar', { timeout: TIMEOUT }, async (t) => {
  // Given
  const sessions = Array.from({ length: 30 }, (_, index) => ({ id: index + 2, title: `Session ${index + 2}`, projectId: 1 }));

  // When
  const app = await garden(t, [], sessions).startApp();
  await app.find(TASKS_ROW);
  const hosts = await app.find({ selector: 'nav button', name: 'Hosts' });
  const skills = await app.find({ selector: 'nav button', name: 'Skills' });

  // Then
  const gap = skills.top - (hosts.top + hosts.height);
  assert.equal(gap, 8);
});

test('Tasks opens a page with a row to each task, its project, status and priority', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await garden(t, GARDEN_TASKS).startApp();
  // Wide enough for every column, which a narrower window narrows (see TasksPage).
  await app.resize(1000, 600);

  // When
  await app.click(TASKS_ROW);
  await app.find(taskRow("Fix the shed's door"));

  // Then
  Screenshots.check({ 'tasks-page': await app.screenshot({ crops: [{ component: 'tasks-page', name: 'full-width', of: [WHOLE_TASKS_PAGE] }, { component: 'tasks-page', name: 'tasks-header', of: [TASKS_HEADER] }, { component: 'tasks-page', name: 'create-task-row', of: [{ selector: 'tr', pattern: /Add a task by name/ }] }, { component: 'tasks-page', name: 'priority-icon-high-medium-low', of: [{ selector: 'td', name: 'High' }, { selector: 'td', name: 'Medium' }, { selector: 'td', name: 'Low' }] }, { component: 'tasks-page/components/column-headers', name: 'default', of: [COLUMN_HEADERS] }, { component: 'tasks-page/components/task-row', name: 'no-status', of: [taskRow('Water the new beds')] }, { component: 'tasks-page/components/task-row/components/field-cells', name: 'with-words', of: [{ selector: 'td', name: 'Garden', within: taskRow('Water the new beds') }, { selector: 'td', name: 'High', within: taskRow('Water the new beds') }] }, { component: 'tasks-page/components/task-row/components/field-cells', name: 'status-cell-start', of: [{ selector: 'td:has(button[aria-label="Start T-1"])' }] }, { component: 'tasks-page/components/task-row/components/field-cells', name: 'status-cell-in-progress', of: [{ selector: 'td:has(button[aria-label="Status of T-2: In progress"])' }] }] }) });
});

test('with no tasks yet, the Tasks page says so, over the row that adds one by name', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await garden(t).startApp();

  // When
  await app.click(TASKS_ROW);
  await app.find(ADD_BY_NAME);

  // Then
  Screenshots.check({ 'tasks-empty': await app.screenshot({ crops: [{ component: 'tasks-page', name: 'empty', of: [WHOLE_TASKS_PAGE] }] }) });
});

test('in the narrowest window, a long name goes onto a second line beside its project, its status and its session', { timeout: TIMEOUT }, async (t) => {
  // Given
  const name = "Ask the council for a second tap by the garden's gate";
  const longNamed = { ...GARDEN_TASKS[1], id: 4, name, projectId: 1, createdAt: daysBefore(1) };
  const app = await garden(t, [...GARDEN_TASKS, longNamed], [{ ...DOOR_SESSION, title: name, taskId: 4 }]).startApp();
  await app.click(TASKS_ROW);
  await app.find(taskRow('Ask the council'));

  // When
  await app.resize(App.NARROWEST, 600);

  // Then
  Screenshots.check({ 'tasks-page-narrow': await app.screenshot({ crops: [{ component: 'tasks-page', name: 'narrowest', of: [WHOLE_TASKS_PAGE] }, { component: 'tasks-page/components/task-row', name: 'narrowest-long-name', of: [taskRow('Ask the council')] }] }) });
});

test('dragging the edge between two column headers resizes the columns on both sides of it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await showEveryColumn(app);

  // When
  await app.drag(RESIZE_HANDLE, RESIZE_BY);

  // Then
  Screenshots.check({ 'tasks-columns-resized': await app.screenshot({ crops: [{ component: 'tasks-page/components/column-headers', name: 'resized', of: [TABLE] }] }) });
});

test('double-clicking the edge puts them back to their default widths', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await showEveryColumn(app);
  await app.drag(RESIZE_HANDLE, RESIZE_BY);

  // When
  await app.click(RESIZE_HANDLE, { count: 2 });

  // Then
  // The page looks as it did when it opened.
  Screenshots.check({ 'tasks-page': await app.screenshot() });
});

test('the columns are as wide as you left them when the app starts again', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = garden(t, GARDEN_TASKS);
  const first = await folders.startApp();
  await first.click(TASKS_ROW);
  await showEveryColumn(first);
  await first.drag(RESIZE_HANDLE, RESIZE_BY);
  await first.close();

  // When
  const again = await folders.startApp();
  await again.resize(1000, 600);
  await again.click(TASKS_ROW);
  await again.find(taskRow("Fix the shed's door"));

  // Then
  // The page looks as it did once the columns were resized.
  Screenshots.check({ 'tasks-columns-resized': await again.screenshot() });
});

test("a task's row follows the pointer while it's dragged, and the others make room for it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);

  // When
  await app.startDrag(taskName("Fix the shed's door"), HALFWAY_UP);

  // Then
  Screenshots.check({ 'tasks-dragging': await app.screenshot({ pointing: true, crops: [{ component: 'tasks-page/components/task-row', name: 'dragged', of: [taskRow("Fix the shed's door")] }] }) });
});

test("a task's row dragged into another position stays there", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);

  // When
  await app.drag(taskName("Fix the shed's door"), TO_THE_TOP);

  // Then
  Screenshots.check({ 'tasks-moved': await app.screenshot() });
});

test('the tasks are in the order you dragged them into when the app starts again', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = garden(t, GARDEN_TASKS);
  const first = await folders.startApp();
  await first.click(TASKS_ROW);
  await first.drag(taskName("Fix the shed's door"), TO_THE_TOP);
  await first.close();

  // When
  const again = await folders.startApp();
  await again.click(TASKS_ROW);
  await again.find(taskRow("Fix the shed's door"));

  // Then
  // The page looks as it did once the row was dragged.
  Screenshots.check({ 'tasks-moved': await again.screenshot() });
});

test("a row can't be dragged while a column sorts the tasks, as the page says", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await app.click(NAME_HEADER);
  await app.find({ selector: 'th[aria-sort="ascending"]', name: 'Name' });

  // When
  await app.drag(taskName('Water the new beds'), TO_THE_TOP);

  // Then
  Screenshots.check({ 'tasks-sorted': await app.screenshot({ crops: [{ component: 'tasks-page', name: 'sorted-by-name', of: [WHOLE_TASKS_PAGE] }, { component: 'tasks-page/components/column-headers', name: 'sorted-by-name', of: [COLUMN_HEADERS] }, { component: 'tasks-page/components/task-row/components/field-cells', name: 'icons-only', of: [{ selector: 'td', name: 'Garden', within: taskRow('Water the new beds') }, { selector: 'td:has(button[aria-label^="Priority of T-1"])' }] }] }) });
});

test('a third click on a column header puts the tasks back in your own order', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await showEveryColumn(app);
  await app.click(NAME_HEADER);
  await app.click(NAME_HEADER);
  await app.find({ selector: 'th[aria-sort="descending"]', name: 'Name' });

  // When
  await app.click(NAME_HEADER);
  await app.waitUntilGone({ selector: 'th[aria-sort]' });

  // Then
  // The page looks as it did when it opened.
  Screenshots.check({ 'tasks-page': await app.screenshot() });
});

test("a task's status opens a menu of statuses in its cell", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);

  // When
  await app.click({ selector: 'button', pattern: /^Status of T-1:/ });
  await app.find({ selector: '[role="menuitemradio"]', name: 'In progress' });

  // Then
  Screenshots.check({ 'tasks-status-menu': await app.screenshot({ crops: [{ component: 'tasks-page', name: 'status-menu-open', of: [STATUS_T1, MENU] }, { component: 'tasks-page', name: 'status-icon-every-status', of: [MENU] }] }) });
});

test("picking a status in a task's menu changes it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await app.click({ selector: 'button', pattern: /^Status of T-1:/ });

  // When
  await app.click({ selector: '[role="menuitemradio"]', name: 'Blocked' });
  await app.find({ selector: 'button', name: 'Status of T-1: Blocked' });
  await app.waitUntilGone({ selector: '[role="menu"]' });

  // Then
  Screenshots.check({ 'tasks-status-changed': await app.screenshot() });
});

test("a task's priority and its project open menus in their cells too", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);

  // When
  await app.click(PRIORITY_T1);
  await app.find(choice('Urgent'));
  const priority = await app.screenshot({ crops: [{ component: 'tasks-page', name: 'priority-menu-open', of: [PRIORITY_T1, MENU] }] });
  await app.press('Escape');
  await app.waitUntilGone(MENU);
  await app.click(PROJECT_T1);
  await app.find(choice('No project'));
  const project = await app.screenshot({ crops: [{ component: 'tasks-page', name: 'project-menu-open', of: [PROJECT_T1, MENU] }] });

  // Then
  Screenshots.check({ 'tasks-priority-menu': priority, 'tasks-project-menu': project });
});

test("a task's ⋮ opens a menu that edits it, marks it as done or deletes it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);

  // When
  await app.click(ROW_MENU);
  await app.find(menuItem('Edit'));

  // Then
  Screenshots.check({ 'tasks-row-menu': await app.screenshot({ crops: [{ component: 'tasks-page/components/task-row', name: 'task-menu-open', of: [ROW_MENU, MENU] }] }) });
});

test("Mark as done in a task's menu takes it out of the table, which hides Done at first", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await app.click(ROW_MENU);

  // When
  await app.click(menuItem('Mark as done'));
  await app.waitUntilGone(taskRow('Water the new beds'));
  await app.waitUntilGone({ selector: '[role="menu"]' });

  // Then
  Screenshots.check({ 'tasks-done-hidden': await app.screenshot() });
});

test('checking Done in Show brings the tasks that are done back, and leaves the menu open', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await app.click(ROW_MENU);
  await app.click(menuItem('Mark as done'));
  await app.waitUntilGone(taskRow('Water the new beds'));

  // When
  await app.click(SHOW);
  await app.click(shownStatus('Done'));
  await app.find({ selector: 'button', name: 'Status of T-1: Done' });

  // Then
  Screenshots.check({ 'tasks-done-shown': await app.screenshot({ crops: [{ component: 'tasks-page', name: 'status-filter-menu-open', of: [{ selector: 'button', pattern: /^Show statuses:/ }, MENU] }] }) });
});

test('with every task hidden by its status, the table says so and offers to show them all', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await app.click(SHOW);

  // When
  await app.click(shownStatus('No status'));
  await app.click(shownStatus('In progress'));
  await app.click(shownStatus('Review'));
  await app.press('Escape');
  await app.waitUntilGone({ selector: '[role="menu"]' });
  await app.find({ name: 'Show all statuses' });

  // Then
  Screenshots.check({ 'tasks-all-hidden': await app.screenshot({ crops: [{ component: 'tasks-page', name: 'all-hidden-by-status', of: [WHOLE_TASKS_PAGE] }, { component: 'tasks-page', name: 'status-filter-menu-some-shown', of: [{ selector: 'button', pattern: /^Show statuses:/ }] }, { component: 'tasks-page', name: 'no-tasks-row-hidden-by-status', of: [{ selector: 'tr', pattern: /^No tasks at the statuses shown/ }] }] }) });
});

test('a search that finds no task says so and offers to clear it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await app.click({ selector: 'button', name: 'Search tasks' });

  // When
  await app.type('greenhouse');
  await app.find({ name: 'Clear search' });

  // Then
  Screenshots.check({ 'tasks-search-no-match': await app.screenshot({ crops: [{ component: 'tasks-page', name: 'search-no-match', of: [WHOLE_TASKS_PAGE] }, { component: 'tasks-page', name: 'no-tasks-row-search', of: [{ selector: 'tr', pattern: /^No tasks match/ }] }] }) });
});

test("Delete task in a task's menu asks before it deletes the task", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await app.click(ROW_MENU);

  // When
  await app.click(menuItem('Delete task'));
  await app.find({ name: 'Are you sure you want to delete this task?' });

  // Then
  Screenshots.check({ 'tasks-row-delete-asks': await app.screenshot({ crops: [{ component: 'tasks-page/components/task-row', name: 'task-menu-delete-asks', of: [DIALOG] }] }) });
});

test('Group by opens a menu of what the rows can be grouped by', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);

  // When
  await app.click(GROUP_BY);
  await app.find(choice('Status'));

  // Then
  Screenshots.check({ 'tasks-group-by-menu': await app.screenshot({ crops: [{ component: 'tasks-page', name: 'field-menu-open', of: [GROUP_BY, MENU] }] }) });
});

test('Group by Status puts the rows under their statuses', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await app.click({ selector: 'button', name: 'Group by' });

  // When
  await app.click({ selector: '[role="menuitemradio"]', name: 'Status' });
  await app.waitUntilGone({ selector: '[role="menu"]' });
  await app.find({ selector: 'td', pattern: /^In progress/ });

  // Then
  Screenshots.check({ 'tasks-grouped': await app.screenshot({ crops: [{ component: 'tasks-page', name: 'grouped-by-status', of: [WHOLE_TASKS_PAGE] }, { component: 'tasks-page', name: 'group-heading-row', of: [{ selector: 'tr', pattern: /^In progress\s*1$/ }] }, { component: 'tasks-page', name: 'field-menu-toolbar', of: [GROUP_BY] }] }) });
});

test('selecting rows brings up a bar, whose Priority changes them all', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await selectTask(app, 'Water the new beds', 'T-1');
  await selectTask(app, 'Find a compost supplier', 'T-2');
  await app.click({ selector: 'button', name: 'Set the priority of the selected tasks' });

  // When
  await app.click({ selector: '[role="menuitemradio"]', name: 'Urgent' });
  await app.find({ selector: 'button', name: 'Priority of T-2: Urgent' });
  await app.waitUntilGone({ selector: '[role="menu"]' });

  // Then
  Screenshots.check({ 'tasks-selected': await app.screenshot({ crops: [{ component: 'tasks-page', name: 'rows-selected', of: [WHOLE_TASKS_PAGE] }, { component: 'tasks-page', name: 'selection-bar', of: [SELECTION_BAR] }, { component: 'tasks-page/components/column-headers', name: 'some-selected', of: [COLUMN_HEADERS] }, { component: 'tasks-page/components/task-row', name: 'selected', of: [taskRow('Water the new beds')] }, { component: 'common', name: 'checkbox-checked', of: [{ selector: '[role="checkbox"]', name: 'Select T-1' }] }, { component: 'common', name: 'checkbox-indeterminate', of: [{ selector: '[role="checkbox"]', name: 'Select every task shown' }] }] }) });
});

test("the bar's Status, Priority and Project open menus over it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await selectTask(app, 'Water the new beds', 'T-1');
  await selectTask(app, 'Find a compost supplier', 'T-2');

  // When
  await app.click(BAR_STATUS);
  await app.find(choice('In progress'));
  const status = await app.screenshot({ crops: [{ component: 'tasks-page', name: 'selection-bar-status-menu', of: [SELECTION_BAR, MENU] }] });
  await app.press('Escape');
  await app.waitUntilGone(MENU);
  await app.click(BAR_PRIORITY);
  await app.find(choice('Urgent'));
  const priority = await app.screenshot({ crops: [{ component: 'tasks-page', name: 'selection-bar-priority-menu', of: [SELECTION_BAR, MENU] }] });
  await app.press('Escape');
  await app.waitUntilGone(MENU);
  await app.click(BAR_PROJECT);
  await app.find(choice('No project'));
  const project = await app.screenshot({ crops: [{ component: 'tasks-page', name: 'selection-bar-project-menu', of: [SELECTION_BAR, MENU] }] });

  // Then
  Screenshots.check({ 'tasks-bar-status-menu': status, 'tasks-bar-priority-menu': priority, 'tasks-bar-project-menu': project });
});

test("a click on the empty space in a task's row opens its page, as its name does", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await showEveryColumn(app);

  // When
  await app.click(taskId('T-1'));
  await app.find(DESCRIPTION);
  await app.find(BACK);
  await app.resize(800, 600);
  await app.find({ pattern: SKILLS_READ });

  // Then
  // The page looks as it does when the task's name opens it.
  Screenshots.check({ 'tasks-opened': await app.screenshot() });
});

test('a Ctrl- or Cmd-click on a row and a Shift-click on another select the rows from one to the other', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await showEveryColumn(app);
  // With Cmd (Meta), as a Ctrl-click on a Mac is a right-click, which clicks nothing, and
  // the row takes either key on every system.
  await app.click(taskId('T-1'), { modifiers: { meta: true } });

  // When
  await app.click(taskName('Find a compost supplier'), { modifiers: { shift: true } });
  await app.find({ selector: '[role="checkbox"][aria-checked="true"]', name: 'Select T-2' });
  await app.resize(800, 600);
  await app.click({ selector: 'button', name: 'Set the priority of the selected tasks' });
  await app.click({ selector: '[role="menuitemradio"]', name: 'Urgent' });
  await app.find({ selector: 'button', name: 'Priority of T-2: Urgent' });
  await app.waitUntilGone({ selector: '[role="menu"]' });

  // Then
  // The page looks as it does when the checkboxes select the same rows.
  Screenshots.check({ 'tasks-selected': await app.screenshot() });
});

test("once a row is selected, a click on another row's empty space selects it too, rather than opening it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await showEveryColumn(app);
  await selectTask(app, 'Water the new beds', 'T-1');

  // When
  await app.click(taskId('T-2'));
  await app.find({ selector: '[role="checkbox"][aria-checked="true"]', name: 'Select T-2' });
  await app.resize(800, 600);
  await app.click({ selector: 'button', name: 'Set the priority of the selected tasks' });
  await app.click({ selector: '[role="menuitemradio"]', name: 'Urgent' });
  await app.find({ selector: 'button', name: 'Priority of T-2: Urgent' });
  await app.waitUntilGone({ selector: '[role="menu"]' });

  // Then
  // The page looks as it does when the checkboxes select the same rows.
  Screenshots.check({ 'tasks-selected': await app.screenshot() });
});

test("the bar's Delete asks before it deletes the tasks selected", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await selectTask(app, 'Water the new beds', 'T-1');
  await selectTask(app, "Fix the shed's door", 'T-3');

  // When
  await app.click({ name: 'Delete', within: SELECTION_BAR });
  await app.find({ name: 'Are you sure you want to delete these 2 tasks?' });

  // Then
  Screenshots.check({ 'tasks-delete-asks': await app.screenshot({ crops: [{ component: 'tasks-page', name: 'selection-bar-delete-asks', of: [SELECTION_BAR, DIALOG] }] }) });
});

test('Delete in the dialog deletes the tasks selected', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await selectTask(app, 'Water the new beds', 'T-1');
  await selectTask(app, "Fix the shed's door", 'T-3');
  await app.click({ name: 'Delete', within: SELECTION_BAR });

  // When
  await app.click({ selector: 'button', name: 'Delete', within: { selector: '[role="dialog"]' } });
  await app.waitUntilGone(taskRow('Water the new beds'));
  await app.waitUntilGone(SELECTION_BAR);

  // Then
  Screenshots.check({ 'tasks-deleted': await app.screenshot() });
});

test("the table's last row creates tasks by name, one after another, with Create task or Enter", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await app.click(ADD_BY_NAME);
  await app.waitForFocus(ROW_NAME);

  // When
  await app.type('Order seed potatoes');
  await app.click(CREATE_TASK);
  await app.find(taskRow('Order seed potatoes'));
  await app.type('Label the herb pots');
  await app.press('Enter');
  await app.find(taskRow('Label the herb pots'));

  // Then
  Screenshots.check({ 'tasks-created': await app.screenshot() });
});

test("a name typed into the table's last row is still there when you come back to the page", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await app.click(ADD_BY_NAME);
  await app.waitForFocus(ROW_NAME);
  await app.type('Order seed potatoes');
  await app.click(sessionRow('Session 1'));
  await app.find({ name: 'Prompt' });

  // When
  await app.click(TASKS_ROW);
  await app.find(ROW_NAME);

  // Then
  Screenshots.check({ 'tasks-name-kept': await app.screenshot({ crops: [{ component: 'tasks-page', name: 'adding-by-name', of: [WHOLE_TASKS_PAGE] }, { component: 'tasks-page', name: 'create-task-row-typing', of: [{ selector: 'tr', pattern: /Create task$/ }] }] }) });
});

test('New task opens a page to write a task on, with the cursor in its name', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.click(TASKS_ROW);
  await app.find(TASKS_PAGE);

  // When
  await app.click(NEW_TASK);
  await app.waitForFocus(NAME);
  await app.find({ pattern: SKILLS_READ });

  // Then
  Screenshots.check({ 'tasks-new': await app.screenshot({ crops: [{ component: 'task-editor/components/project-field', name: 'no-project', of: [PROJECT_FIELD] }, { component: 'task-editor/components/project-field', name: 'project-select-no-project', of: [{ selector: 'button', name: 'No project' }] }, { component: 'task-editor/components/description-editor', name: 'empty', of: [DESCRIPTION_AREA] }, { component: '', name: 'new-task-page-empty', of: [NEW_TASK_PAGE] }] }) });
});

test('Create task creates the task you wrote, which has a row on the Tasks page', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await garden(t).startApp();
  await writeTask(app);

  // When
  await app.click(CREATE_TASK);
  await app.find(taskRow('Water the new beds'));

  // Then
  Screenshots.check({ 'tasks-written': await app.screenshot() });
});

test("Ctrl+Enter creates the task too, even on its project's button, which has the focus once you've picked one", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await garden(t).startApp();
  await writeTask(app);
  // Reading what Garden gives Claude leaves the focus there too.
  await app.waitForFocus({ selector: 'button', name: 'Garden', within: { selector: 'form' } });

  // When
  await app.press('Enter', { ctrl: true });
  await app.find(taskRow('Water the new beds'));

  // Then
  // The new task's name has the focus, as it does after a click, but shows it only here.
  Screenshots.check({ 'tasks-written-with-keys': await app.screenshot() });
});

test('Create task asks for a name when the task has none', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await garden(t).startApp();
  await app.click(TASKS_ROW);
  await app.click(NEW_TASK);
  await app.waitForFocus(NAME);
  await app.click(DESCRIPTION);
  await app.type('Water each bed until the soil is damp all the way down.');
  await app.find({ pattern: SKILLS_READ });

  // When
  await app.click(CREATE_TASK);
  await app.find({ name: 'Give the task a name.' });
  await app.waitForFocus(NAME);

  // Then
  Screenshots.check({ 'tasks-no-name': await app.screenshot({ crops: [{ component: 'task-editor', name: 'name-missing', of: [TASK_EDITOR] }, { component: '', name: 'new-task-page-name-missing', of: [NEW_TASK_PAGE] }] }) });
});

test("what you've written of a new task is still there when you come back from a session", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await garden(t).startApp();
  await writeTask(app);
  await app.click(sessionRow('Session 1'));
  await app.find({ name: 'Prompt' });

  // When
  await app.click(TASKS_ROW);
  await app.click(NEW_TASK);
  await app.waitForFocus(DESCRIPTION);
  await app.find({ pattern: SKILLS_READ });

  // Then
  Screenshots.check({ 'tasks-draft': await app.screenshot({ crops: [{ component: '', name: 'new-task-page-written', of: [NEW_TASK_PAGE] }] }) });
});

test("what you've written of a new task is still there when the app starts again", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = garden(t);
  const first = await folders.startApp();
  await writeTask(first);
  await first.close();

  // When
  const again = await folders.startApp();
  await again.click(TASKS_ROW);
  await again.click(NEW_TASK);
  await again.waitForFocus(DESCRIPTION);
  await again.find({ pattern: SKILLS_READ });

  // Then
  // The page looks as it does when you come back from a session.
  Screenshots.check({ 'tasks-draft': await again.screenshot() });
});

test("Cancel discards what you've written of a new task", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.click(TASKS_ROW);
  await app.click(NEW_TASK);
  await app.waitForFocus(NAME);
  await app.type('Water the new beds');
  await app.find({ pattern: SKILLS_READ });

  // When
  await app.click({ selector: 'button', name: 'Cancel' });
  await app.click(NEW_TASK);
  await app.waitForFocus(NAME);
  await app.find({ pattern: SKILLS_READ });

  // Then
  // The page looks as it does when New task first opens it.
  Screenshots.check({ 'tasks-new': await app.screenshot() });
});

test('New task starts with the project you picked for the last task you created', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await garden(t).startApp();
  await writeTask(app);
  await app.click(CREATE_TASK);
  await app.find(taskRow('Water the new beds'));

  // When
  await app.click(NEW_TASK);
  await app.waitForFocus(NAME);
  await app.find({ pattern: SKILLS_READ });

  // Then
  Screenshots.check({ 'tasks-last-project': await app.screenshot() });
});

test('New task starts with the project you picked for a task you cancelled', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await garden(t).startApp();
  await writeTask(app);
  await app.click({ selector: 'button', name: 'Cancel' });

  // When
  await app.click(NEW_TASK);
  await app.waitForFocus(NAME);
  await app.find({ pattern: SKILLS_READ });

  // Then
  // The page looks as it does once you've created the task.
  Screenshots.check({ 'tasks-last-project': await app.screenshot() });
});

test("a task's name opens its page, as it was saved, with Tasks over it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);

  // When
  await app.click(taskName('Water the new beds'));
  await app.find(DESCRIPTION);
  await app.find(BACK);
  await app.find({ pattern: SKILLS_READ });

  // Then
  Screenshots.check({ 'tasks-opened': await app.screenshot({ crops: [{ component: 'task-page', name: 'not-started', of: [TASK_EDITOR] }, { component: 'task-editor', name: 'skill-list-unreadable', of: [NAMED_SKILLS] }, { component: 'task-editor', name: 'add-images-button', of: [{ selector: 'button', name: 'Add images' }] }, { component: 'task-editor/components/project-field', name: 'unreadable', of: [PROJECT_FIELD] }, { component: 'task-editor/components/project-field', name: 'customizations-line-unreadable', of: [{ pattern: /^Couldn't read its skills, MCP servers and plugins/ }] }, { component: 'task-editor/components/description-editor', name: 'with-text', of: [DESCRIPTION_AREA] }] }) });
});

test("Edit in a task's menu opens its page, to type on at the end of its description, which it says is saved", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await app.click(ROW_MENU);

  // When
  await app.click(menuItem('Edit'));
  await app.waitForFocus(DESCRIPTION);
  await app.type(' The long hose reaches them all.');
  await app.find({ name: 'Saved' });
  await app.find({ pattern: SKILLS_READ });

  // Then
  Screenshots.check({ 'tasks-edited': await app.screenshot({ crops: [{ component: 'task-page', name: 'saved', of: [TASK_EDITOR] }, { component: 'task-page', name: 'saved-note', of: [SAVED] }] }) });
});

test("a name changed on a task's page shows in its row", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await app.click(taskName('Water the new beds'));
  // In the middle of the field, past the name's end, which is where the cursor goes.
  await app.click(NAME);
  await app.type(' twice');

  // When
  await app.click(BACK);
  await app.find(taskRow('Water the new beds twice'));

  // Then
  Screenshots.check({ 'tasks-renamed': await app.screenshot() });
});

test("a task whose name you empty on its page keeps the name it had", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await showEveryColumn(app);
  await app.click(taskName('Water the new beds'));
  await app.click(NAME);
  await app.hold('Backspace');
  await app.hold('Backspace');
  await app.find({ selector: 'input:placeholder-shown', name: 'Name' });

  // When
  await app.click(BACK);
  await app.find(taskRow('Water the new beds'));

  // Then
  // The page looks as it did when it opened.
  Screenshots.check({ 'tasks-page': await app.screenshot() });
});

test('going back from a task finds the Tasks page as you left it, with its rows grouped', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await app.click({ selector: 'button', name: 'Group by' });
  await app.click({ selector: '[role="menuitemradio"]', name: 'Status' });
  await app.waitUntilGone({ selector: '[role="menu"]' });
  await app.click(taskName('Water the new beds'));
  await app.waitForFocus(DESCRIPTION);

  // When
  await app.click(BACK);
  await app.find({ selector: 'td', pattern: /^In progress/ });

  // Then
  // The page looks as it did once the rows were grouped.
  Screenshots.check({ 'tasks-grouped': await app.screenshot() });
});

test('coming back from a session finds the Tasks page as you left it too', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await app.click({ selector: 'button', name: 'Group by' });
  await app.click({ selector: '[role="menuitemradio"]', name: 'Status' });
  await app.waitUntilGone({ selector: '[role="menu"]' });
  await app.click(sessionRow('Session 1'));
  await app.find({ name: 'Prompt' });

  // When
  await app.click(TASKS_ROW);
  await app.find({ selector: 'td', pattern: /^In progress/ });

  // Then
  // The page looks as it did once the rows were grouped.
  Screenshots.check({ 'tasks-grouped': await app.screenshot() });
});

test('a task set to To do is picked up by Claude in a session of its own, which sets its status', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t, { claude: [WATERING] });
  // Wide enough for each status in words, which a narrower window shows as its icon.
  await showEveryColumn(app);

  // When
  await setToDo(app);
  await app.find({ selector: 'button', name: 'Status of T-1: Review' });
  await app.find({ name: 'Projects, 1 unread' });

  // Then
  Screenshots.check({ 'tasks-picked-up': await app.screenshot({ crops: [{ component: 'tasks-page', name: 'claude-picked-up', of: [WHOLE_TASKS_PAGE] }, { component: 'tasks-page/components/task-row', name: 'picked-up', of: [taskRow('Water the new beds')] }] }) });
});

test("deleting a task's session leaves the task's status as it was, and its row says the session was deleted", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await garden(t, GARDEN_TASKS, [COMPOST_SESSION]).startApp();
  await app.click(TASKS_ROW);
  await showEveryColumn(app);

  // When
  await deleteCompostSession(app);

  // Then
  Screenshots.check({ 'tasks-session-deleted': await app.screenshot({ crops: [{ component: 'tasks-page/components/task-row', name: 'session-deleted', of: [taskRow('Find a compost supplier')] }, { component: '', name: 'centre-panel-tasks', of: [CENTRE_PANEL] }, { component: '', name: 'deleted-session-note-cell', of: [{ selector: 'td span:has(> svg)', pattern: /Deleted$/ }] }, { component: 'sidebar', name: 'tasks-open', of: [SIDEBAR] }, { component: 'sidebar', name: 'tasks-row-selected', of: [TASKS_ROW] }] }) });
});

test("a task's page says that its session was deleted, where Open session was", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await garden(t, GARDEN_TASKS, [COMPOST_SESSION]).startApp();
  await app.click(TASKS_ROW);
  await app.click(taskName('Find a compost supplier'));
  await app.find({ selector: 'button', name: 'Open session' });

  // When
  await deleteCompostSession(app);
  await app.find({ pattern: SKILLS_READ });

  // Then
  Screenshots.check({ 'task-page-session-deleted': await app.screenshot({ crops: [{ component: 'task-page', name: 'session-deleted', of: [TASK_EDITOR] }, { component: '', name: 'deleted-session-note-page', of: [{ selector: 'span:has(> svg)', name: 'Session deleted' }] }] }) });
});

test('picking To do again has Claude start on a task at To do whose session was deleted', { timeout: TIMEOUT }, async (t) => {
  // Given
  const [watering, ...others] = GARDEN_TASKS;
  const app = await garden(t, [{ ...watering, status: 'todo', sessionDeleted: true }, ...others]).startApp({ claude: [WATERING] });
  await app.click(TASKS_ROW);
  await showEveryColumn(app);

  // When
  await app.click({ selector: 'button', name: 'Status of T-1: To do' });
  await app.click({ selector: '[role="menuitemradio"]', pattern: /^To do/ });
  await app.find({ selector: 'button', name: 'Status of T-1: Review' });
  await app.find({ name: 'Projects, 1 unread' });

  // Then
  // The page looks as it does once a task with no status is set to To do.
  Screenshots.check({ 'tasks-picked-up': await app.screenshot() });
});

test("Start in a task's row has Claude pick the task up", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t, { claude: [WATERING] });
  await showEveryColumn(app);

  // When
  await app.click({ selector: 'button', name: 'Start T-1' });
  await app.find({ selector: 'button', name: 'Status of T-1: Review' });
  await app.find({ name: 'Projects, 1 unread' });

  // Then
  // The page looks as it does once To do is picked in the status's menu.
  Screenshots.check({ 'tasks-picked-up': await app.screenshot() });
});

test("the bar's Start has Claude pick up only the tasks selected that have no status", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t, { claude: [WATERING] });
  await showEveryColumn(app);
  await selectTask(app, 'Water the new beds', 'T-1');
  await selectTask(app, 'Find a compost supplier', 'T-2');

  // When
  await app.click({ ...START, within: SELECTION_BAR });
  await app.find({ selector: 'button', name: 'Status of T-1: Review' });
  await app.find({ name: 'Projects, 1 unread' });

  // Then
  // The page looks as it does once To do is picked in T-1's menu, with no bar.
  Screenshots.check({ 'tasks-picked-up': await app.screenshot() });
});

test("Start on a task's page has Claude pick the task up, and turns into Open session", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t, { claude: [WATERING] });
  await app.click(taskName('Water the new beds'));
  await app.waitForFocus(DESCRIPTION);
  await app.find({ pattern: SKILLS_READ });

  // When
  await app.click(START);
  await app.find(OPEN_SESSION);
  await app.find({ name: 'Projects, 1 unread' });

  // Then
  Screenshots.check({ 'tasks-started-on-page': await app.screenshot({ crops: [{ component: 'task-page', name: 'started-open-session', of: [TASK_EDITOR] }, { component: 'task-editor', name: 'skill-list-none-named', of: [NAMED_SKILLS] }, { component: 'task-editor/components/project-field', name: 'nothing-of-its-own', of: [PROJECT_FIELD] }] }) });
});

test("Open session on a task's page opens the session Claude picked it up in", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t, { claude: [WATERING] });
  await app.click(taskName('Water the new beds'));
  await app.waitForFocus(DESCRIPTION);
  await app.find({ pattern: SKILLS_READ });
  await app.click(START);
  await app.find({ name: 'Projects, 1 unread' });

  // When
  await app.click(OPEN_SESSION);
  await app.find({ name: 'Worked for 2s' });

  // Then
  // The chat looks as it does when you open it from the sidebar.
  Screenshots.check({ 'tasks-picked-up-chat': await app.screenshot() });
});

test("a new task's project opens a menu of your projects", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await garden(t).startApp();
  await app.click(TASKS_ROW);
  await app.click(NEW_TASK);
  await app.waitForFocus(NAME);

  // When
  await app.click({ selector: 'button', name: 'No project' });
  await app.find(choice('Garden'));
  await app.find({ pattern: SKILLS_READ });

  // Then
  Screenshots.check({ 'tasks-new-project-menu': await app.screenshot({ crops: [{ component: 'task-editor/components/project-field', name: 'project-select-open', of: [PROJECT_FIELD, MENU] }] }) });
});

test("picking a new task's project names the skills, MCP servers and plugins it gives Claude", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await garden(t, [], [], GARDEN_CUSTOMIZATIONS).startApp({ summingClaude: true });

  // When
  await writeTask(app);
  await app.find(GARDEN_COUNTS);

  // Then
  Screenshots.check({ 'tasks-project-customizations': await app.screenshot({ crops: [{ component: 'task-editor/components/project-field', name: 'customizations-listed', of: [PROJECT_FIELD] }, { component: 'task-editor/components/project-field', name: 'customizations-line-counts', of: [GARDEN_COUNTS] }, { component: 'task-editor/components/project-field/components/customization-rows', name: 'three-kinds', of: [CUSTOMIZATION_ROWS] }, { component: 'task-editor/components/project-field/components/customization-rows', name: 'pill-row-skills', of: [{ selector: '[role="group"]', pattern: /^Skills/ }] }, { component: '', name: 'new-task-page-project-customizations', of: [NEW_TASK_PAGE] }] }) });
});

test("clicking one of a project's skills says what it does", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await wateringTask(t);

  // When
  await app.click(pill('/water-beds'));
  await app.find(ADD_SKILL);

  // Then
  Screenshots.check({ 'tasks-skill-card': await app.screenshot({ crops: [{ component: 'task-editor', name: 'skill-card-open', of: [TASK_EDITOR] }, { component: 'task-editor/components/project-field/components/customization-rows', name: 'skill-pill-card', of: [pill('/water-beds'), DIALOG] }] }) });
});

test("a skill's card adds it to the description, where the cursor is", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await wateringTask(t);
  await app.click(pill('/water-beds'));

  // When
  await app.click(ADD_SKILL);
  await app.waitForFocus(DESCRIPTION);
  await app.type('does it.');
  await app.find({ name: 'Saved' });

  // Then
  Screenshots.check({ 'tasks-skill-added': await app.screenshot({ crops: [{ component: 'task-editor', name: 'skill-in-description', of: [TASK_EDITOR] }, { component: 'task-editor/components/description-editor', name: 'skill-chip', of: [DESCRIPTION_AREA] }] }) });
});

test("you can type on after a skill's name in a task's description, once a space, a line break or a typo's fix has made it a chip", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await wateringTask(t);

  // When
  await app.type(' Use /water-beds');
  await app.type(' ');
  await app.type('first, and /garden:plan-beds');
  await app.press('Enter', { shift: true });
  await app.type('Then /order-seds');
  await app.click({ selector: 'button', name: 'Change to /order-seeds' });
  await app.type(' too.');

  // Then
  const [description] = await app.texts(DESCRIPTION);
  assert.deepEqual(
    [description.split('all the way down. ')[1], await app.texts(SKILL_CHIPS)],
    ['Use /water-beds first, and /garden:plan-beds Then /order-seeds too.', ['/water-beds', '/garden:plan-beds', '/order-seeds']],
  );
});

test("a slash in a task's description lists the skills Claude has in its project, with those that come with Claude Code", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await wateringTask(t);
  await app.resize(800, 760);

  // When
  await app.type(' Then /');
  await app.find(SKILL_MENU);

  // Then
  Screenshots.check({ 'tasks-skill-menu': await app.screenshot({ crops: [{ component: 'task-editor/components/description-editor', name: 'skill-menu-open', of: [DESCRIPTION_AREA, SKILL_MENU] }] }) });
});

test("a skill a task names is a chip, whose card says what it is, and a typo of one offers the skill to change it to", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await wateringTask(t);
  await app.resize(800, 760);
  await app.type(' Use /water');
  await app.press('Enter');
  await app.type('for that.');
  await app.press('Enter');
  await app.type('Have /code');
  await app.press('Enter');
  await app.type('check the rota. ');

  // When
  await app.type('Then /order-seds');
  await app.find({ selector: 'button', name: 'Change to /order-seeds' });
  const typo = await app.screenshot({ crops: [{ component: 'task-editor', name: 'skill-list-with-typo', of: [NAMED_SKILLS] }, { component: 'task-editor/components/description-editor', name: 'skill-card-typo', of: [DESCRIPTION_AREA] }] });
  await app.click({ selector: 'button', name: '/code-review' });
  await app.find({ selector: 'p', name: 'Review the current diff or a PR for bugs' });
  const chip = await app.screenshot({ crops: [{ component: 'task-editor/components/description-editor', name: 'skill-card-bundled', of: [DESCRIPTION_AREA] }] });

  // Then
  Screenshots.check({ 'tasks-skill-typo': typo, 'tasks-bundled-skill': chip });
});

test("clicking one of a project's MCP servers says what it runs, and a plugin, where it's from and what it brings", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await wateringTask(t);

  // When
  await app.click(pill('garden:weather'));
  await app.find({ name: 'garden-weather --town "Elm Street"' });
  const server = await app.screenshot({ crops: [{ component: 'task-editor/components/project-field/components/customization-rows', name: 'mcp-server-pill-card', of: [pill('garden:weather'), DIALOG] }] });
  await app.press('Escape');
  await app.click(pill('garden'));
  await app.find({ pattern: /^From the community marketplace/ });
  const plugin = await app.screenshot({ crops: [{ component: 'task-editor/components/project-field/components/customization-rows', name: 'plugin-pill-card', of: [pill('garden'), DIALOG] }] });

  // Then
  Screenshots.check({ 'tasks-mcp-server-card': server, 'tasks-plugin-card': plugin });
});

test('the names you fold away under a project stay folded when the app starts again', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = garden(t, GARDEN_TASKS, [], GARDEN_CUSTOMIZATIONS);
  const first = await folders.startApp({ summingClaude: true });
  await first.click(TASKS_ROW);
  await first.click(taskName('Water the new beds'));
  await first.click(GARDEN_COUNTS);
  await first.waitUntilGone(pill('/water-beds'));
  await first.close();

  // When
  const again = await folders.startApp({ summingClaude: true });
  await again.click(TASKS_ROW);
  await again.click(taskName('Water the new beds'));
  await again.waitForFocus(DESCRIPTION);
  await again.find(GARDEN_COUNTS);

  // Then
  Screenshots.check({ 'tasks-customizations-folded': await again.screenshot({ crops: [{ component: 'task-editor', name: 'customizations-folded', of: [TASK_EDITOR] }, { component: 'task-editor/components/project-field', name: 'folded', of: [PROJECT_FIELD] }] }) });
});

test('a project with more than nine skills shows the rest once you ask for them', { timeout: TIMEOUT }, async (t) => {
  // Given
  const names = ['book-a-visit', 'check-the-greenhouse-heating', 'compost-rota', 'draw-a-planting-plan', 'find-volunteers', 'label-seedlings', 'order-seeds', 'plan-the-open-day', 'rotate-crops', 'sharpen-tools', 'water-beds', 'write-newsletter'];
  const server = 'soil-moisture-sensors-in-the-greenhouse-and-the-beds-by-the-shed-and-the-gate';
  const files = names.reduce((all, name) => ({ ...all, ...skillFile(name, 'What it does.') }), { '.mcp.json': JSON.stringify({ mcpServers: { [server]: { command: 'sensors' } } }) });
  const app = await garden(t, GARDEN_TASKS, [], files).startApp({ summingClaude: true });
  await app.click(TASKS_ROW);
  await app.click(taskName('Water the new beds'));
  await app.waitForFocus(DESCRIPTION);

  // When
  await app.click(pill('Show 4 more'));
  await app.find(pill('/write-newsletter'));

  // Then
  Screenshots.check({ 'tasks-many-customizations': await app.screenshot({ crops: [{ component: 'task-editor', name: 'many-customizations', of: [TASK_EDITOR] }, { component: 'task-editor/components/project-field', name: 'many-shown', of: [PROJECT_FIELD] }, { component: 'task-editor/components/project-field/components/customization-rows', name: 'many-shown', of: [CUSTOMIZATION_ROWS] }, { component: 'task-editor/components/project-field/components/customization-rows', name: 'customization-pill-long-name', of: [{ selector: '[role="group"] button', pattern: /^soil-moisture-sensors/ }] }] }) });
});

test("the page of a task that Claude has started on doesn't name what its project gives Claude", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await garden(t, GARDEN_TASKS, [], GARDEN_CUSTOMIZATIONS).startApp({ summingClaude: true });
  await app.click(TASKS_ROW);

  // When
  await app.click(taskName("Fix the shed's door"));
  await app.waitForFocus(DESCRIPTION);
  await app.find({ pattern: SKILLS_READ });

  // Then
  Screenshots.check({ 'task-page-started': await app.screenshot({ crops: [{ component: 'task-page', name: 'started-no-customizations', of: [TASK_EDITOR] }] }) });
});

test('a task that Claude creates in a chat is on the Tasks page, and its page says which session it came from', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await withCreatedTask(t);

  // When
  await openCreatedTask(app);

  // Then
  Screenshots.check({ 'task-page-created-by-claude': await app.screenshot({ crops: [{ component: 'task-page', name: 'created-by-claude', of: [TASK_EDITOR] }, { component: 'task-page', name: 'by-claude-note-created', of: [BY_CLAUDE] }] }) });
});

test("the session that a task's page says it came from opens as you click its title", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await withCreatedTask(t);
  await openCreatedTask(app);

  // When
  await app.click({ selector: 'main button', name: 'Mulch the beds with straw' });
  await app.find({ name: 'Worked for 2s' });

  // Then
  Screenshots.check({ 'tasks-created-in-chat': await app.screenshot() });
});

test('once that session is deleted, the page still says its title, with nothing to open', { timeout: TIMEOUT }, async (t) => {
  // Given
  const title = 'Mulch every bed with straw before the first frost, starting with the ones by the shed';
  const created = { id: 1, name: 'Order more straw', description: '', projectId: 1, status: 'none', priority: 'none', createdAt: daysBefore(1), createdBy: { tabId: 9, title } };
  const app = await garden(t, [created]).startApp();

  // When
  await openCreatedTask(app);

  // Then
  Screenshots.check({ 'task-page-creator-deleted': await app.screenshot({ crops: [{ component: 'task-page', name: 'creator-session-deleted', of: [TASK_EDITOR] }, { component: 'task-page', name: 'by-claude-note-session-deleted', of: [BY_CLAUDE] }] }) });
});

test("what Claude changes of a task in a chat shows on the task's page while it's open, with the session it came from", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await garden(t, [{ id: 1, name: 'Order straw', description: '', projectId: 1, status: 'none', priority: 'none', createdAt: daysBefore(1) }]).startApp({ claude: [CHANGING] });
  await app.send('Mulch the beds with straw');
  await app.click(TASKS_ROW);

  // When
  await app.click(taskName('Order straw'));
  await app.find({ pattern: /^Three bales are left/ });
  await app.find({ name: 'Projects, 1 unread' });
  await app.find({ pattern: SKILLS_READ });

  // Then
  Screenshots.check({ 'task-page-changed-by-claude': await app.screenshot({ crops: [{ component: 'task-page', name: 'changed-by-claude', of: [TASK_EDITOR] }, { component: 'task-page', name: 'by-claude-note-changed', of: [BY_CLAUDE] }] }) });
});

test('Claude asks before it deletes tasks, with a list of them', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await garden(t, GARDEN_TASKS).startApp({ claude: [DELETING] });

  // When
  await askToDelete(app);

  // Then
  Screenshots.check({ 'tasks-claude-delete-asks': await app.screenshot({ mask: [THINKING_ROW], crops: [{ component: 'claude-input/components/text-box/components/permission-prompt', name: 'delete-tasks', of: [PERMISSION_PROMPT] }] }) });
});

test('Allow once there deletes them', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await garden(t, GARDEN_TASKS).startApp({ claude: [DELETING] });
  await askToDelete(app);

  // When
  await app.click({ name: 'Allow once' });
  await app.find({ pattern: /^Worked for/ });
  await app.click(TASKS_ROW);
  await app.find(TASKS_PAGE);

  // Then
  Screenshots.check({ 'tasks-claude-deleted': await app.screenshot() });
});

test("an image pasted into a new task's description shows over it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await garden(t).startApp();
  await writeTask(app);

  // When
  await app.pasteImage(DESCRIPTION, 'beds.png', RampImage.up());
  await app.find(imageTile('beds.png'));

  // Then
  Screenshots.check({ 'tasks-image-pasted': await app.screenshot({ crops: [{ component: 'task-editor/components/task-image-tile', name: 'tile', of: [{ selector: 'li:has(button[aria-label="Open beds.png"])' }] }, { component: '', name: 'new-task-page-image-pasted', of: [NEW_TASK_PAGE] }] }) });
});

test("images are picked with the + and dropped on a task's page, which says what it couldn't add", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = garden(t, GARDEN_TASKS);
  const plan = folders.writeBytes(['files', 'bed-plan.png'], RampImage.up());
  const shed = folders.writeBytes(['files', 'shed.png'], RampImage.down());
  const rota = folders.write(['files', 'rota.md'], '# Hose rota');
  const app = await folders.startApp();
  await app.click(TASKS_ROW);
  await app.click({ selector: 'button', name: 'Water the new beds' });
  await app.waitForFocus(DESCRIPTION);
  await app.find({ pattern: SKILLS_READ });

  // When
  await app.chooseFiles([plan], () => app.click({ name: 'Add images' }));
  await app.find(imageTile('bed-plan.png'));
  await app.dropFiles(DESCRIPTION, [shed, rota]);
  await app.find(imageTile('shed.png'));

  // Then
  Screenshots.check({ 'tasks-images-added': await app.screenshot({ crops: [{ component: 'task-editor', name: 'images-with-problem', of: [TASK_EDITOR] }] }) });
});

test("clicking a task's image shows it large", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await garden(t).startApp();
  await writeTask(app);
  await app.pasteImage(DESCRIPTION, 'beds.png', RampImage.up());

  // When
  await app.click(imageTile('beds.png'));
  await app.find({ selector: '[role="dialog"] img' });

  // Then
  Screenshots.check({ 'tasks-image-large': await app.screenshot({ crops: [{ component: 'task-editor/components/task-image-tile', name: 'image-dialog-open', of: [DIALOG] }] }) });
});

test("a task's images go to Claude with the message that starts it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await garden(t).startApp({ claude: [WATERING] });
  await writeTask(app);
  await app.pasteImage(DESCRIPTION, 'beds.png', RampImage.up());

  // When
  await app.click({ selector: 'button', name: 'Create and start' });
  await app.find({ name: 'Projects, 1 unread' });
  await app.click(sessionRow('Water the new beds'));
  await app.find({ name: 'Worked for 2s' });

  // Then
  Screenshots.check({ 'tasks-images-sent': await app.screenshot() });
});

test('Create and start creates the task you wrote and has Claude pick it up', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await garden(t).startApp({ claude: [WATERING] });
  await writeTask(app);

  // When
  await app.click({ selector: 'button', name: 'Create and start' });
  await app.find({ selector: 'button', name: 'Status of T-1: Review' });
  await app.find({ name: 'Projects, 1 unread' });

  // Then
  Screenshots.check({ 'tasks-created-and-started': await app.screenshot() });
});

test('the session Claude picks a task up in shows its name and description as the message', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t, { claude: [WATERING] });
  await setToDo(app);
  await app.find({ name: 'Projects, 1 unread' });

  // When
  await app.click(sessionRow('Water the new beds'));
  await app.find({ name: 'Worked for 2s' });

  // Then
  Screenshots.check({ 'tasks-picked-up-chat': await app.screenshot() });
});

test("Open in a task's row opens the session Claude picked it up in, and unfolds its project", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t, { claude: [WATERING] });
  await setToDo(app);
  await app.find({ name: 'Projects, 1 unread' });
  await app.click({ selector: 'nav button', pattern: /^Toggle .*Garden/ });
  await app.waitUntilGone(sessionRow('Water the new beds'));

  // When
  await app.click(openInRow('T-1'));
  await app.find({ name: 'Worked for 2s' });

  // Then
  // The window looks as it does once a click on the session's row in the sidebar opens it.
  Screenshots.check({ 'tasks-picked-up-chat': await app.screenshot() });
});

test('pointing at Open says what its icon means, and how long ago you last sent a message there', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await garden(t, GARDEN_TASKS, [DOOR_SESSION]).startApp();
  await app.click(TASKS_ROW);

  // When
  await app.hover(openInRow('T-3'));
  await app.find({ name: 'Last message 3h ago' });

  // Then
  Screenshots.check({ 'tasks-session-tooltip': await app.screenshot({ pointing: true, crops: [{ component: 'tasks-page/components/task-row', name: 'hovered', of: [taskRow("Fix the shed's door")] }, { component: 'tasks-page/components/task-row/components/open-session-button', name: 'pointed-at', of: [openInRow('T-3'), TOOLTIP] }, { component: 'tasks-page/components/task-row/components/open-session-button', name: 'session-summary-unread', of: [TOOLTIP] }] }) });
});
