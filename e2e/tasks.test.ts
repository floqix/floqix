// The sidebar's Tasks section, under Projects, where you write tasks down for Claude: the
// section, which shows once Tasks is turned on; its +, which makes a task and opens its
// page in the chat's place; the page, which keeps what you type; a task left blank, which
// goes when you leave its page; and a task's trash, which deletes it after asking, with its
// page if it's open (see ui/src/components/sidebar/components/tasks-section/ and
// ui/src/components/task-page/, and the notes in their folders). Tasks is a feature in
// development, off until it's turned on in Settings' In development tab, as a developer
// does, which a copy run as the tests run it shows only when it's started with
// --in-development (see FeaturesInDevelopment in ui/src/services/features-in-development/).
// So every other test's sidebar ends with Projects.
import { test, type TestContext } from 'node:test';
import type { App } from './lib/app/app.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';

const TIMEOUT = 300_000;

// The Tasks heading's +, rather than a new task's row, which goes by the same name until
// it has one of its own.
const NEW_TASK = { selector: '[data-section-heading] button', name: 'New task' };

// A task page's fields.
const NAME = { selector: 'input', name: 'Name' };
const DESCRIPTION = { selector: 'textarea', name: 'Description' };

// A task's row under Tasks, by its name.
function taskRow(name: string) {
  return { selector: '[data-task-row]', name };
}

// A session's row in the sidebar, by its title.
function sessionRow(title: string) {
  return { selector: '[data-tab-row]', name: new RegExp(`^${title}( |$)`) };
}

// Starts the app in folders, with Settings' In development tab, turns Tasks on there, as a
// developer does, and goes back to the chat of Tab 1, the session it opened on.
async function tasksOn(folders: AppFolders) {
  const app = await folders.startApp({ args: ['--in-development'] });
  await app.click({ selector: 'button', name: 'Settings' });
  await app.click({ selector: 'button', name: 'In development' });
  await app.click({ selector: '[role="switch"]', name: 'Tasks' });
  await app.find({ selector: '[role="switch"][aria-checked="true"]', name: 'Tasks' });
  await app.click(sessionRow('Tab 1'));
  await app.waitUntilGone({ selector: 'button', name: 'In development' });
  return app;
}

// The folders of an app with a project, Garden, holding one session, Tab 1, which is
// open, and the tasks given (tasks).
function garden(t: TestContext, tasks: object[] = []) {
  const folders = AppFolders.make(t);
  const folder = folders.repository('garden', { 'notes.txt': 'The community garden opened in April.\n' });
  folders.sessions({
    tabs: [{ id: 1, title: 'Tab 1', projectId: 1 }],
    selectedId: 1,
    nextId: 2,
    projects: [{ id: 1, name: 'Garden', path: folder, open: true }],
    nextProjectId: 2,
    tasks,
    nextTaskId: tasks.length + 1,
  });
  return folders;
}

// An app with Garden, as above, and two tasks, one for Garden and one in no project, with
// Tasks turned on.
function gardenWithTasks(t: TestContext): Promise<App> {
  return tasksOn(
    garden(t, [
      {
        id: 1,
        name: 'Water the new beds',
        description: 'The beds by the shed were planted on Monday. Water each one until the soil is damp all the way down.',
        projectId: 1,
      },
      { id: 2, name: 'Find a compost supplier', description: 'List three suppliers within ten miles, with what each charges.', projectId: null },
    ]),
  );
}

test("the sidebar shows Tasks, under Projects, once it's turned on in Settings' In development tab", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ args: ['--in-development'] });
  await app.click({ selector: 'button', name: 'Settings' });
  await app.click({ selector: 'button', name: 'In development' });

  // When
  await app.click({ selector: '[role="switch"]', name: 'Tasks' });
  await app.click({ selector: '[data-tab-row]', name: /^Tab 1/ });
  await app.find({ selector: 'section', name: 'Tasks' });
  await app.waitUntilGone({ selector: 'button', name: 'In development' });

  // Then
  Screenshots.check({ 'tasks-turned-on': await app.screenshot() });
});

test("the Tasks heading's + opens a new task's page, with the cursor in its name", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await tasksOn(AppFolders.make(t));

  // When
  await app.click(NEW_TASK);
  await app.waitForFocus(NAME);

  // Then
  Screenshots.check({ 'tasks-new': await app.screenshot() });
});

test("a task's page keeps its name, description and project as you type them", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await tasksOn(garden(t));
  await app.click(NEW_TASK);
  await app.waitForFocus(NAME);

  // When
  await app.type('Water the new beds');
  await app.click(DESCRIPTION);
  await app.type('The beds by the shed were planted on Monday. Water each one until the soil is damp all the way down.');
  await app.click({ selector: 'button', name: 'No project' });
  await app.click({ selector: '[role="menuitemradio"]', name: 'Garden' });
  await app.waitUntilGone({ selector: '[role="menu"]' });
  await app.find(taskRow('Water the new beds'));

  // Then
  Screenshots.check({ 'tasks-written': await app.screenshot() });
});

test('a task left blank goes when you leave its page', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await tasksOn(AppFolders.make(t));
  await app.click(NEW_TASK);
  await app.find(taskRow('New task'));

  // When
  await app.click(sessionRow('Tab 1'));
  await app.waitUntilGone(taskRow('New task'));

  // Then
  Screenshots.check({ 'tasks-blank-gone': await app.screenshot() });
});

test("a task's row opens its page again, as it was saved", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenWithTasks(t);

  // When
  await app.click(taskRow('Water the new beds'));
  await app.find(DESCRIPTION);

  // Then
  Screenshots.check({ 'tasks-opened': await app.screenshot() });
});

test("a task's trash asks before it deletes the task", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenWithTasks(t);
  await app.hover(taskRow('Find a compost supplier'));

  // When
  await app.click({ name: 'Delete task', within: taskRow('Find a compost supplier') });
  await app.find('Are you sure you want to delete this task?');

  // Then
  Screenshots.check({ 'tasks-delete-asks': await app.screenshot() });
});

test('Delete in the popup deletes the task, and its page goes back to the chat', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await gardenWithTasks(t);
  await app.click(taskRow('Water the new beds'));
  await app.find(DESCRIPTION);
  await app.hover(taskRow('Water the new beds'));
  await app.click({ name: 'Delete task', within: taskRow('Water the new beds') });

  // When
  await app.click({ selector: 'button', name: 'Delete' });
  await app.waitUntilGone(taskRow('Water the new beds'));

  // Then
  Screenshots.check({ 'tasks-deleted': await app.screenshot() });
});
