import { App } from '../../../../e2e/lib/app/app.ts';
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

  // The status of the task with the ID given, in its row, once it's at status.
  private static status(id: string, status: string) {
    return { selector: 'button', pattern: new RegExp(`^Status of ${id}: ${status}`) };
  }

  // Points at the row of the task named name, which shows its checkbox, and selects it.
  private static async select(app: App, name: string, id: string) {
    await app.hover({ selector: 'tbody tr', pattern: new RegExp(name) });
    await app.click({ selector: '[role="checkbox"]', name: `Select ${id}` });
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
    const app = await Scene.startApp(folders, { args: new HeldEvents(folders, []).args, claude: [TasksScene.WORKING] }, 1040, 640);
    await Shop.connect(app);
    await app.click({ selector: 'nav button', name: 'Tasks' });
    await TasksScene.select(app, 'Fix the flaky login test', 'T-21');
    await TasksScene.select(app, 'Reindex every night', 'T-24');
    await TasksScene.select(app, 'Cache suggestions', 'T-25');
    await app.find({ selector: '[role="toolbar"]', name: 'Selected tasks' });
    await this.picture(app, 'tasks-selected', Scene.PANEL);
    await app.click({ selector: 'button', name: 'Start', within: { selector: '[role="toolbar"]', name: 'Selected tasks' } });
    await app.find(TasksScene.status('T-21', 'In progress'));
    await app.find(TasksScene.status('T-24', 'In progress'));
    await app.find(TasksScene.status('T-25', 'To do'));
    await this.picture(app, 'tasks', { ...Scene.PANEL, height: 520 });
    await this.narrowPicture(app, 'tasks', 620, 740);
    await app.resize(1040, 590);
    await app.click({ selector: 'header button', name: 'New task' });
    await app.waitForFocus({ selector: 'input', name: 'Name' });
    await app.type('Show when an item is back in stock');
    await app.press('Enter');
    await app.waitForFocus({ selector: '[role="textbox"]', name: 'Description' });
    await app.type('On the page of an item that has sold out, let customers leave their email address, and write to them once it can be bought again.');
    await app.click({ selector: 'button', name: 'No project' });
    await app.click({ selector: '[role="menuitemradio"]', name: 'shop' });
    await this.picture(app, 'task-new', Scene.PANEL);
    await this.narrowPicture(app, 'task-new', 660);
  }
}
