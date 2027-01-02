import { App } from '../../../../e2e/lib/app/app.ts';
import type { PictureFrame } from '../../../../e2e/lib/app/interfaces/PictureFrame.ts';
import type { AppFolders } from '../../../../e2e/lib/app-folders/appFolders.ts';
import { HeldEvents } from '../../../../e2e/lib/held-events/heldEvents.ts';
import { Turn } from '../../../../e2e/lib/turn.ts';
import { Scene } from './scene.ts';
import { Shop } from './shop.ts';

// The Tasks page, with tasks at several statuses, several of them selected, and a new one as it's
// written.
export class TasksScene extends Scene {
  readonly name = 'tasks';

  private static readonly TASKS = [
    { id: 21, name: 'Fix the flaky login test', projectId: Shop.SHOP, status: 'none', priority: 'high' },
    { id: 22, name: 'Rate-limit sign-in', projectId: Shop.ORDERS, status: 'review', priority: 'urgent' },
    { id: 23, name: 'Move to Postgres 18', projectId: Shop.ORDERS, status: 'input', priority: 'medium' },
    { id: 24, name: 'Reindex every night', projectId: Shop.SEARCH, status: 'none', priority: 'medium' },
    { id: 25, name: 'Cache suggestions', projectId: Shop.SEARCH, status: 'none', priority: 'medium' },
    { id: 26, name: 'Drop unused feature flags', projectId: Shop.SHOP, status: 'none', priority: 'low' },
    { id: 27, name: 'Write the API changelog', projectId: Shop.ORDERS, status: 'none', priority: 'none' },
  ].map((task) => ({ description: '', createdAt: App.NOW - 86_400_000, ...task }));
  private static readonly WORKING = new Turn().thinking().call('bash-1', 'Bash', { command: 'npm test', description: 'Run the tests' }).wait(600_000).result('bash-1', 'All passed.').reply('Done.').lines;

  // What you write of a new task, each line after a line break.
  private static readonly DESCRIPTION = [
    'On the page of an item that has sold out, let customers leave their email address, and write to them once it can be bought again.',
    '',
    '- Keep the addresses in a table of their own, with the item each is for.',
    '- Send each address one email, then delete it.',
    '- Leave out what the shop no longer sells.',
    '',
    "It's done when a test sells an item out, puts it back in stock, and finds the email.",
  ];

  // The narrowest window where the Tasks page has each task's ID, and its status and priority in words,
  // and the one for narrow screens, where most of the tasks' names fit.
  private static readonly LIST_WINDOW = { width: 980, height: 620 };
  private static readonly NARROW_LIST_WINDOW = { width: 740, height: 660 };
  // The top of the Tasks page, and the last row under its tasks.
  private static readonly HEADER = { selector: 'main header' };
  private static readonly LAST_ROW = { selector: 'main button', name: 'Add a task by name' };
  private static readonly NEW_TASK = { selector: 'header button', name: 'New task' };
  // The bar that shows while tasks are selected, and Start in it.
  private static readonly SELECTION_BAR = { selector: '[role="toolbar"]', name: 'Selected tasks' };
  private static readonly START_SELECTED = { selector: 'button', name: 'Start', within: TasksScene.SELECTION_BAR };
  // What the row of a task that needs an answer says of it, and Open beside that.
  private static readonly NEEDS_ANSWER = [TasksScene.status('T-23', 'User input'), TasksScene.open('Move to Postgres 18')];
  // The menu of a task's status, and Done in it.
  private static readonly STATUS_MENU = { selector: '[role="menu"]' };
  private static readonly DONE = { selector: '[role="menuitemradio"]', name: 'Done' };
  // The New task page: what you write there, from the page's label to the description, then the skills
  // that the description names, and the button at the end.
  private static readonly NEW_TASK_LABEL = { selector: 'main form p', name: 'New task' };
  private static readonly NEW_TASK_DESCRIPTION = { selector: '[role="textbox"]', name: 'Description' };
  private static readonly NAMED_SKILLS = { selector: 'main form div:has(> span)', pattern: /^Named skills/ };
  private static readonly CREATE_TASK = { selector: 'main button', name: 'Create task' };

  // The status of the task with the ID given, in its row, once it's at status.
  private static status(id: string, status: string) {
    return { selector: 'button', pattern: new RegExp(`^Status of ${id}: ${status}`) };
  }

  // The name of a task in its row, and the button that opens its session.
  private static taskName(name: string) {
    return { selector: 'tbody button', name };
  }

  private static open(name: string) {
    return { selector: 'tbody button', name: 'Open', within: { selector: 'tbody tr', pattern: new RegExp(name) } };
  }

  // Points at the row of the task named name, which shows its checkbox, and selects it.
  private static async select(app: App, name: string, id: string) {
    await app.hover({ selector: 'tbody tr', pattern: new RegExp(name) });
    await app.click({ selector: '[role="checkbox"]', name: `Select ${id}` });
  }

  // Types lines into what has the focus.
  private static async typeLines(app: App, [first, ...rest]: string[]) {
    await app.type(first);
    for (const line of rest) {
      await app.press('Enter');
      if (line) await app.type(line);
    }
  }

  // Takes what frame says of the Tasks page, then what narrowFrame says of it for narrow screens.
  private async listPicture(app: App, name: string, frame: PictureFrame, narrowFrame = frame) {
    await this.partsPicture(app, name, frame, { window: TasksScene.LIST_WINDOW, narrowWindow: TasksScene.NARROW_LIST_WINDOW, narrowFrame });
  }

  protected async play(folders: AppFolders) {
    const minutesAgo = (minutes: number) => App.NOW - minutes * 60_000;
    Shop.open(
      folders,
      [
        { title: 'Accept gift cards', projectId: Shop.SHOP },
        { title: 'Rate-limit sign-in', projectId: Shop.ORDERS, taskId: 22, lastMessageAt: minutesAgo(52), answeredAt: minutesAgo(40) },
        { title: 'Move to Postgres 18', projectId: Shop.ORDERS, taskId: 23, lastMessageAt: minutesAgo(24), answeredAt: minutesAgo(9), unseen: true },
      ],
      TasksScene.TASKS,
    );
    const app = await Scene.startApp(folders, { args: new HeldEvents(folders, []).args, claude: [TasksScene.WORKING] }, Scene.PAGE_WINDOW_WIDTH, 640);
    await Shop.connect(app);
    await app.click({ selector: 'nav button', name: 'Tasks' });
    await TasksScene.select(app, 'Fix the flaky login test', 'T-21');
    await TasksScene.select(app, 'Reindex every night', 'T-24');
    await TasksScene.select(app, 'Cache suggestions', 'T-25');
    await app.find(TasksScene.SELECTION_BAR);
    await this.listPicture(app, 'tasks-selected', { of: [TasksScene.HEADER, TasksScene.SELECTION_BAR], ring: [TasksScene.START_SELECTED] });
    await app.click(TasksScene.START_SELECTED);
    await app.find(TasksScene.status('T-21', 'In progress'));
    await app.find(TasksScene.status('T-24', 'In progress'));
    await app.find(TasksScene.status('T-25', 'To do'));
    await this.listPicture(app, 'tasks', { of: [TasksScene.HEADER, TasksScene.LAST_ROW] });
    await this.listPicture(app, 'task-new', { of: [TasksScene.HEADER, TasksScene.taskName('Rate-limit sign-in')], ring: [TasksScene.NEW_TASK] });
    await this.listPicture(
      app,
      'tasks-open',
      { of: [TasksScene.HEADER, TasksScene.LAST_ROW], ring: TasksScene.NEEDS_ANSWER },
      { of: [{ selector: 'main th', name: 'Name' }, TasksScene.open('Cache suggestions')], padding: 8, ring: TasksScene.NEEDS_ANSWER },
    );
    await app.click(TasksScene.status('T-22', 'Review'));
    await app.find(TasksScene.DONE);
    await this.listPicture(
      app,
      'tasks-done',
      { of: [TasksScene.HEADER, TasksScene.LAST_ROW, TasksScene.STATUS_MENU], ring: [TasksScene.DONE], ringGap: 0 },
      { of: [TasksScene.taskName('Rate-limit sign-in'), TasksScene.STATUS_MENU], ring: [TasksScene.DONE], ringGap: 0 },
    );
    await app.press('Escape');
    await app.waitUntilGone(TasksScene.STATUS_MENU);
    await app.click(TasksScene.NEW_TASK);
    await app.waitForFocus({ selector: 'input', name: 'Name' });
    await app.type('Show when an item is back in stock');
    await app.press('Enter');
    await app.waitForFocus(TasksScene.NEW_TASK_DESCRIPTION);
    await TasksScene.typeLines(app, TasksScene.DESCRIPTION);
    await app.click({ selector: 'button', name: 'No project' });
    await app.click({ selector: '[role="menuitemradio"]', name: 'shop' });
    await this.partsPicture(app, 'task-describe', { of: [TasksScene.NEW_TASK_LABEL, TasksScene.CREATE_TASK], ring: [TasksScene.NEW_TASK_LABEL, TasksScene.NEW_TASK_DESCRIPTION], ringGap: Scene.FIELDS_RING_GAP });
    await this.partsPicture(app, 'task-start', { of: [TasksScene.NAMED_SKILLS, TasksScene.CREATE_TASK], ring: [{ selector: 'main button', name: 'Create and start' }] });
    await this.partsPicture(app, 'task-save', { of: [TasksScene.NEW_TASK_LABEL, TasksScene.CREATE_TASK], ring: [TasksScene.CREATE_TASK] });
  }
}
