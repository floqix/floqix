import type { AppFolders } from '../../../../e2e/lib/app-folders/appFolders.ts';
import { HeldEvents } from '../../../../e2e/lib/held-events/heldEvents.ts';
import { CommandRan } from '../../../../e2e/lib/held-events/outside-events/commandRan.ts';
import { Turn } from '../../../../e2e/lib/turn.ts';
import { Scene } from './scene.ts';

// An SSH host as it's added, down to a session on it.
export class SshHostScene extends Scene {
  readonly name = 'ssh-host';

  private static readonly ANSWER = new Turn()
    .thinking()
    .call('bash-1', 'Bash', { command: 'nvidia-smi', description: 'See what the GPU is' })
    .result('bash-1', 'NVIDIA L4')
    .call('bash-2', 'Bash', { command: 'npm run reindex -- --dry-run', description: 'Time a full reindex' })
    .result('bash-2', '41m 12s')
    .reply('A full reindex takes 41 minutes here, and 36 of them go to making the embeddings one at a time. In batches of 64 on the GPU, it should take about 6.').lines;

  protected async play(folders: AppFolders) {
    folders.sessions({ tabs: [{ id: 1, title: 'Accept gift cards', projectId: 1, renamed: true }], selectedId: 1, nextId: 2, projects: [{ id: 1, name: 'shop', path: folders.folder('shop'), open: true }], nextProjectId: 2 });
    const events = new HeldEvents(folders, [new CommandRan()]);
    const app = await Scene.startApp(folders, { args: events.args, claude: [SshHostScene.ANSWER] }, 1000, 900);
    await app.click({ name: 'New project' });
    await this.picture(app, 'new-project-host', { ...Scene.DIALOG, ring: [Scene.dialogButton('Add a container or host')] });
    await app.click(Scene.dialogButton('Add a container or host'));
    await this.picture(app, 'add-host-ssh', { ...Scene.DIALOG, ring: [Scene.dialogButton('SSH host')] });
    await app.click(Scene.dialogButton('SSH host'));
    await app.find({ selector: 'code', pattern: /sudo sh/ });
    await app.click({ selector: 'input', name: 'Hostname or IP address' });
    await app.type('gpu-box');
    await app.find({ name: 'Found' });
    await this.picture(app, 'ssh-address', { of: [...Scene.DIALOG_HEADER, ...Scene.setupStep(1)], padding: Scene.DIALOG_PADDING, ring: Scene.ADDRESS_FIELDS });
    await this.picture(app, 'ssh-command', { of: Scene.setupStep(2), padding: Scene.DIALOG_PADDING, ring: [Scene.dialogButton('Copy')] });
    events.happen(new CommandRan());
    await app.find({ selector: 'button:enabled', name: 'Sign in with your browser' });
    await this.picture(app, 'ssh-sign-in', { of: [...Scene.setupStep(4), Scene.dialogButton('New project on')], padding: Scene.DIALOG_PADDING, ring: [Scene.dialogButton('Sign in with your browser')] });
    await app.click({ selector: 'button:enabled', name: 'Sign in with your browser' });
    await app.click({ selector: '[role="dialog"] button:enabled', name: 'New project on gpu-box' });
    await app.click({ name: 'My project' });
    await app.type('search');
    await app.press('Tab');
    await app.press('a', { ctrl: true });
    await app.type('/home/me/search');
    await this.picture(app, 'ssh-project', { ...Scene.DIALOG, ring: Scene.PROJECT_FIELDS });
    await app.click({ selector: 'button', name: 'Create project' });
    await app.click({ selector: 'main button', name: 'New session' });
    await app.send('Why does a full reindex take so long?');
    await app.find({ pattern: /^A full reindex takes 41 minutes/ });
    await app.resize(720, 520);
    await this.picture(app, 'ssh-session', { ring: [Scene.projectRow('search')] });
    await this.picture(app, 'ssh-session-narrow', { ...Scene.PROJECTS, ring: [Scene.projectRow('search')] });
  }
}
