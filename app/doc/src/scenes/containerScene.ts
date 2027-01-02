import type { AppFolders } from '../../../../e2e/lib/app-folders/appFolders.ts';
import { HeldEvents } from '../../../../e2e/lib/held-events/heldEvents.ts';
import { CommandRan } from '../../../../e2e/lib/held-events/outside-events/commandRan.ts';
import { Started } from '../../../../e2e/lib/held-events/outside-events/started.ts';
import { Turn } from '../../../../e2e/lib/turn.ts';
import { Scene } from './scene.ts';

// A container as it's added on the local machine, down to a session in it.
export class ContainerScene extends Scene {
  readonly name = 'container';

  private static readonly QUESTION = 'Clone acme/orders and run its tests';
  // The message as it shows in the chat.
  private static readonly SENT = { selector: '[data-turn-start] > div', name: ContainerScene.QUESTION };
  private static readonly ANSWER = new Turn()
    .thinking()
    .call('bash-1', 'Bash', { command: 'gh repo clone acme/orders', description: 'Clone the repository' })
    .result('bash-1', "Cloning into 'orders'...")
    .call('bash-2', 'Bash', { command: 'npm install', description: 'Install its packages' })
    .result('bash-2', 'added 212 packages')
    .call('bash-3', 'Bash', { command: 'npm test', description: 'Run the tests' })
    .result('bash-3', '48 tests passed')
    .reply("It's cloned and installed, and all 48 tests pass in the container.").lines;

  protected async play(folders: AppFolders) {
    folders.sessions({ tabs: [{ id: 1, title: 'Accept gift cards', projectId: 1, renamed: true }], selectedId: 1, nextId: 2, projects: [{ id: 1, name: 'shop', path: folders.folder('shop'), open: true }], nextProjectId: 2 });
    const events = new HeldEvents(folders, [new CommandRan(), new Started()]);
    const app = await Scene.startApp(folders, { args: events.args, claude: [ContainerScene.ANSWER] }, 1000, 900);
    await app.click({ name: 'New project' });
    await app.click(Scene.dialogButton('Add a container or host'));
    await this.picture(app, 'add-host-container', { ...Scene.DIALOG, ring: [Scene.dialogButton('Container')] });
    await app.click(Scene.dialogButton('Container'));
    await app.find({ selector: 'code', pattern: /docker run/ });
    await app.click({ selector: 'input', name: 'Hostname or IP address' });
    await app.type('docker-1');
    await app.find({ name: 'Found' });
    await this.picture(app, 'container-command', { of: Scene.setupStep(2), padding: Scene.DIALOG_PADDING, ring: [{ selector: '[role="radiogroup"]' }, Scene.dialogButton('Copy')] });
    await app.press('a', { ctrl: true });
    await app.type('localhost');
    await app.find({ name: 'Starting the container' });
    await this.picture(app, 'container-starting', { of: [...Scene.DIALOG_HEADER, ...Scene.setupStep(1), ...Scene.setupStep(2)], padding: Scene.DIALOG_PADDING, ring: Scene.ADDRESS_FIELDS });
    events.happen(new Started());
    await app.find({ selector: 'button:enabled', name: 'Sign in with your browser' });
    await this.picture(app, 'container-sign-in', { of: [...Scene.setupStep(4), Scene.dialogButton('New project on')], padding: Scene.DIALOG_PADDING, ring: [Scene.dialogButton('Sign in with your browser')] });
    await app.click({ selector: 'button:enabled', name: 'Sign in with your browser' });
    await app.click({ selector: '[role="dialog"] button:enabled', name: 'New project on localhost' });
    await app.click({ name: 'My project' });
    await app.type('orders');
    await this.picture(app, 'container-project', { ...Scene.DIALOG, ring: Scene.PROJECT_FIELDS });
    await app.click({ selector: 'button', name: 'Create project' });
    await app.click({ selector: 'main button', name: 'New session' });
    await app.send(ContainerScene.QUESTION);
    await app.find({ pattern: /^It's cloned and installed/ });
    await app.resize(720, 520);
    await this.picture(app, 'container-session', { ring: [ContainerScene.SENT] });
    await this.narrowPicture(app, 'container-session', 560, { ring: [ContainerScene.SENT] });
  }
}
