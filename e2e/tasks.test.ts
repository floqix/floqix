// Tasks, which you write down for Claude: the sidebar's Tasks row, under Projects, which
// shows once Tasks is turned on; the Tasks page it opens, a table with a row to each task;
// a row's cells, which change a task's status from a menu, and the ⋮ at its end, whose
// menu edits the task, marks it as done or deletes it; the resize handles between the
// column headers, which resize the columns; Group by; the bar that comes up for the rows
// selected, which changes or deletes them; the row that adds tasks by name; New task,
// which opens a new task's page; a task's page, which opens ready to type on at the end of
// its description, keeps what you type and goes back to the Tasks page, as you left it, but
// for a task left blank, which is gone; and a task set to To do, which Claude picks up in a
// session of its own, setting its status as it goes (see ui/src/components/tasks-page/ and
// ui/src/components/task-page/, and the notes in their folders). Tasks is a feature in
// development, off until it's turned on in Settings' In development tab, as a user does
// (see FeaturesInDevelopment in ui/src/services/features-in-development/). So every other
// test's sidebar ends with Projects.
import { test, type TestContext } from 'node:test';
import { App } from './lib/app/app.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import type { AppOptions } from './lib/interfaces/AppOptions.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// The sidebar's Tasks row, and the Tasks page it opens.
const TASKS_ROW = { selector: 'nav button', name: 'Tasks' };
const TASKS_PAGE = { selector: 'h1', name: 'Tasks' };

// The Tasks page's New task, at its top, and the button over a task's page that goes back.
const NEW_TASK = { selector: 'header button', name: 'New task' };
const BACK = { selector: 'main button', name: 'Tasks' };

// A task page's fields.
const NAME = { selector: 'input', name: 'Name' };
const DESCRIPTION = { selector: 'textarea', name: 'Description' };

// The bar that comes up for the rows selected.
const SELECTION_BAR = { selector: '[role="toolbar"]', name: 'Selected tasks' };

// A task's row in the table, by its name.
function taskRow(name: string) {
  return { selector: 'tr', name: new RegExp(name) };
}

// The resize handle on the edge between two column headers, Project's and Status's, and how
// far the tests drag it: no further than Status can make room for by itself, so that
// putting those two columns back to their default widths puts back the whole table.
const RESIZE_HANDLE = { selector: '.cursor-col-resize', within: { selector: 'th', name: 'Project' } };
const RESIZE_BY = { x: 30, y: 0 };

// The ⋮ at the end of T-1's row, and an item of the menu it opens, by its words.
const ROW_MENU = { selector: 'button', name: 'Actions for T-1' };
function menuItem(name: string) {
  return { selector: '[role="menuitem"]', name };
}

// A task's name in its row, which opens its page.
function taskName(name: string) {
  return { selector: 'td button', name };
}

// A session's row in the sidebar, by its title.
function sessionRow(title: string) {
  return { selector: '[data-tab-row]', name: new RegExp(`^${title}( |$)`) };
}

// A day before the tests' clock (see App.NOW), as a task saved then has it.
function daysBefore(days: number) {
  return App.NOW - days * 86_400_000;
}

// Starts the app in folders, as options say (see AppOptions), turns Tasks on in Settings'
// In development tab, as a user does, and goes back to the chat of Session 1, the session
// it opened on.
async function tasksOn(folders: AppFolders, options: AppOptions = {}) {
  const app = await folders.startApp(options);
  await app.click({ selector: 'button', name: 'Settings' });
  await app.click({ selector: 'button', name: 'In development' });
  await app.click({ selector: '[role="switch"]', name: 'Tasks' });
  await app.find({ selector: '[role="switch"][aria-checked="true"]', name: 'Tasks' });
  await app.click(sessionRow('Session 1'));
  await app.waitUntilGone({ selector: 'button', name: 'In development' });
  return app;
}

// The folders of an app with a project, Garden, holding one session, Session 1, which is
// open, and the tasks given (tasks).
function garden(t: TestContext, tasks: object[] = []) {
  const folders = AppFolders.make(t);
  const folder = folders.repository('garden', { 'notes.txt': 'The community garden opened in April.\n' });
  folders.sessions({
    tabs: [{ id: 1, title: 'Session 1', projectId: 1 }],
    selectedId: 1,
    nextId: 2,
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
  { id: 3, name: "Fix the shed's door", description: '', projectId: 1, status: 'done', priority: 'low', createdAt: daysBefore(2) },
];

// An app with Garden, as above, and its three tasks, started as options say (see
// AppOptions), with Tasks turned on and its page open.
async function gardenTasks(t: TestContext, options: AppOptions = {}): Promise<App> {
  const app = await tasksOn(garden(t, GARDEN_TASKS), options);
  await app.click(TASKS_ROW);
  await app.find(TASKS_PAGE);
  return app;
}

// Claude working on T-1 once it has picked it up: it reads the garden's notes, sets the
// task's status to Review, and says what it did.
const WATERING = new Turn()
  .call('read-1', 'Read', { file_path: 'notes.txt' })
  .result('read-1', 'The community garden opened in April.')
  .setTaskStatus('status-1', 'request-1', 'Review')
  .reply('I watered each bed by the shed until the soil was damp all the way down.').lines;

// Sets T-1, at No status, to To do, from its menu.
async function setToDo(app: App) {
  await app.click({ selector: 'button', name: 'Status of T-1: No status' });
  await app.click({ selector: '[role="menuitemradio"]', name: 'To do' });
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

test("the sidebar shows Tasks, under Projects, once it's turned on in Settings' In development tab", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.click({ selector: 'button', name: 'Settings' });
  await app.click({ selector: 'button', name: 'In development' });

  // When
  await app.click({ selector: '[role="switch"]', name: 'Tasks' });
  await app.click(sessionRow('Session 1'));
  await app.find(TASKS_ROW);
  await app.waitUntilGone({ selector: 'button', name: 'In development' });

  // Then
  Screenshots.check({ 'tasks-turned-on': await app.screenshot() });
});

test('Tasks opens a page with a row to each task, its project, status, priority and day', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await tasksOn(garden(t, GARDEN_TASKS));
  // Wide enough for every column, which a narrower window narrows (see TasksPage).
  await app.resize(1000, 600);

  // When
  await app.click(TASKS_ROW);
  await app.find(taskRow("Fix the shed's door"));

  // Then
  Screenshots.check({ 'tasks-page': await app.screenshot() });
});

test('dragging the edge between two column headers resizes the columns on both sides of it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await showEveryColumn(app);

  // When
  await app.drag(RESIZE_HANDLE, RESIZE_BY);

  // Then
  Screenshots.check({ 'tasks-columns-resized': await app.screenshot() });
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
  const first = await tasksOn(folders);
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

test("a task's status opens a menu of statuses in its cell", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);

  // When
  await app.click({ selector: 'button', name: /^Status of T-1:/ });
  await app.find({ selector: '[role="menuitemradio"]', name: 'In progress' });

  // Then
  Screenshots.check({ 'tasks-status-menu': await app.screenshot() });
});

test("picking a status in a task's menu changes it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await app.click({ selector: 'button', name: /^Status of T-1:/ });

  // When
  await app.click({ selector: '[role="menuitemradio"]', name: 'Done' });
  await app.find({ selector: 'button', name: 'Status of T-1: Done' });
  await app.waitUntilGone({ selector: '[role="menu"]' });

  // Then
  Screenshots.check({ 'tasks-status-changed': await app.screenshot() });
});

test("a task's ⋮ opens a menu that edits it, marks it as done or deletes it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);

  // When
  await app.click(ROW_MENU);
  await app.find(menuItem('Edit'));

  // Then
  Screenshots.check({ 'tasks-row-menu': await app.screenshot() });
});

test("Mark as done in a task's menu puts it at Done", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await app.click(ROW_MENU);

  // When
  await app.click(menuItem('Mark as done'));
  await app.find({ selector: 'button', name: 'Status of T-1: Done' });
  await app.waitUntilGone({ selector: '[role="menu"]' });

  // Then
  // The page looks as it does once Done is picked in the status's own menu.
  Screenshots.check({ 'tasks-status-changed': await app.screenshot() });
});

test("Delete task in a task's menu asks before it deletes the task", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await app.click(ROW_MENU);

  // When
  await app.click(menuItem('Delete task'));
  await app.find('Are you sure you want to delete this task?');

  // Then
  Screenshots.check({ 'tasks-row-delete-asks': await app.screenshot() });
});

test('Group by Status puts the rows under their statuses', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await app.click({ selector: 'button', name: 'Group by' });

  // When
  await app.click({ selector: '[role="menuitemradio"]', name: 'Status' });
  await app.waitUntilGone({ selector: '[role="menu"]' });
  await app.find({ selector: 'td', name: /^In progress/ });

  // Then
  Screenshots.check({ 'tasks-grouped': await app.screenshot() });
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
  Screenshots.check({ 'tasks-selected': await app.screenshot() });
});

test("the bar's Delete asks before it deletes the tasks selected", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await selectTask(app, 'Water the new beds', 'T-1');
  await selectTask(app, "Fix the shed's door", 'T-3');

  // When
  await app.click({ name: 'Delete', within: SELECTION_BAR });
  await app.find('Are you sure you want to delete these 2 tasks?');

  // Then
  Screenshots.check({ 'tasks-delete-asks': await app.screenshot() });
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

test('Create task adds tasks by name, one after another', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await app.click({ selector: 'button', name: 'Create task' });
  await app.waitForFocus({ selector: 'input', name: "New task's name" });

  // When
  await app.type('Order seed potatoes');
  await app.press('Enter');
  await app.find(taskRow('Order seed potatoes'));
  await app.type('Label the herb pots');
  await app.press('Enter');
  await app.find(taskRow('Label the herb pots'));

  // Then
  Screenshots.check({ 'tasks-created': await app.screenshot() });
});

test("New task opens a new task's page, with the cursor in its name", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await tasksOn(AppFolders.make(t));
  await app.click(TASKS_ROW);
  await app.find(TASKS_PAGE);

  // When
  await app.click(NEW_TASK);
  await app.waitForFocus(NAME);

  // Then
  Screenshots.check({ 'tasks-new': await app.screenshot() });
});

test("a new task's page keeps what you type, which its row on the Tasks page shows", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await tasksOn(garden(t));
  await app.click(TASKS_ROW);
  await app.click(NEW_TASK);
  await app.waitForFocus(NAME);
  await app.type('Water the new beds');
  await app.click(DESCRIPTION);
  await app.type('The beds by the shed were planted on Monday. Water each one until the soil is damp all the way down.');
  await app.click({ selector: 'button', name: 'No project' });
  await app.click({ selector: '[role="menuitemradio"]', name: 'Garden' });
  await app.waitUntilGone({ selector: '[role="menu"]' });

  // When
  await app.click(BACK);
  await app.find(taskRow('Water the new beds'));

  // Then
  Screenshots.check({ 'tasks-written': await app.screenshot() });
});

test("a new task left blank goes when you go back to the Tasks page", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await app.click(NEW_TASK);
  await app.waitForFocus(NAME);

  // When
  await app.click(BACK);
  await app.find(TASKS_PAGE);
  await app.waitForCount({ selector: 'td button', name: /^(Water the new beds|Find a compost supplier|Fix the shed's door|New task)$/ }, 3);

  // Then
  Screenshots.check({ 'tasks-blank-gone': await app.screenshot() });
});

test("a task's name opens its page, as it was saved, with Tasks over it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);

  // When
  await app.click(taskName('Water the new beds'));
  await app.find(DESCRIPTION);
  await app.find(BACK);

  // Then
  Screenshots.check({ 'tasks-opened': await app.screenshot() });
});

test("Edit in a task's menu opens its page, to type on at the end of its description", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t);
  await app.click(ROW_MENU);

  // When
  await app.click(menuItem('Edit'));
  await app.waitForFocus(DESCRIPTION);
  await app.type(' The long hose reaches them all.');

  // Then
  Screenshots.check({ 'tasks-edited': await app.screenshot() });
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
  await app.find({ selector: 'td', name: /^In progress/ });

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
  Screenshots.check({ 'tasks-picked-up': await app.screenshot() });
});

test('the session Claude picks a task up in shows its name and description as the message', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenTasks(t, { claude: [WATERING] });
  await setToDo(app);
  await app.find({ name: 'Projects, 1 unread' });

  // When
  await app.click(sessionRow('Water the new beds'));
  await app.find('Worked for 2s');

  // Then
  Screenshots.check({ 'tasks-picked-up-chat': await app.screenshot() });
});
