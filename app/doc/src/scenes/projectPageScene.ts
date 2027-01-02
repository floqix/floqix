import type { AppFolders } from '../../../../e2e/lib/app-folders/appFolders.ts';
import { Turn } from '../../../../e2e/lib/turn.ts';
import { Scene } from './scene.ts';

// A project's own page, as it opens once the project has been created on the local machine. It
// says where the project's folder is, so it's one that isn't there, rather than the temporary one
// that another scene has in your user's folder.
export class ProjectPageScene extends Scene {
  readonly name = 'project-page';

  protected async play(folders: AppFolders) {
    folders.sessions({ tabs: [{ id: 1, title: 'Session 1', renamed: true }], selectedId: 1, nextId: 2, projects: [{ id: 1, name: 'shop', path: Scene.LOCAL_FOLDER, open: true }], nextProjectId: 2 });
    const app = await Scene.startApp(folders, { claude: [new Turn().reply('Done.').lines] }, Scene.STEP_WINDOW_WIDTH, 600);
    await app.hover(Scene.projectRow('shop'));
    await app.click({ name: 'Project actions for shop' });
    await app.click({ selector: '[role="menuitem"]', pattern: /^Project settings/ });
    await this.newSessionPicture(app, 'new-session');
  }
}
