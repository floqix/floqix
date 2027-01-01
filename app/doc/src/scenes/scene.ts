import fs from 'node:fs';
import path from 'node:path';
import { App } from '../../../../e2e/lib/app/app.ts';
import type { PictureFrame } from '../../../../e2e/lib/app/interfaces/PictureFrame.ts';
import { AppFolders } from '../../../../e2e/lib/app-folders/appFolders.ts';
import type { AppOptions } from '../../../../e2e/lib/interfaces/AppOptions.ts';

// A scene that some of the documentation's pictures are taken in: the app, started as the
// end-to-end tests start it, hidden, in folders of its own and with a mock claude, with work
// staged in it, and what's done there from one picture to the next. So the pictures show the real
// app, cost nothing, come out the same each time, and have nothing of yours in them.
export abstract class Scene {
  // What a picture shows of the dialog that's open.
  protected static readonly DIALOG: PictureFrame = { of: [{ selector: '[role="dialog"]' }] };
  // What one shows of the page beside the sidebar, or of the chat.
  protected static readonly PANEL: PictureFrame = { of: [{ selector: 'main' }] };

  private static readonly IMAGES = path.join(import.meta.dirname, '..', '..', 'images');
  // The row at the end of a conversation while Claude works, whose timer counts.
  private static readonly THINKING_ROW = { selector: 'div:has(> span > .thinking-lattice)' };
  // The models that Claude Code offers, as it describes them, and the levels they work at.
  private static readonly EFFORT_LEVELS = ['low', 'medium', 'high', 'xhigh', 'max'];
  private static readonly MODELS = [
    { value: 'default', resolvedModel: 'claude-opus-5-5', displayName: 'Default (recommended)', description: 'Use the default model (currently Opus 5.5)' },
    { value: 'opus', resolvedModel: 'claude-opus-5-5', displayName: 'Opus', description: 'Opus 5.5 · For complex work and everyday tasks' },
    { value: 'fable', resolvedModel: 'claude-fable-5-2', displayName: 'Fable', description: 'Fable 5.2 · For your toughest challenges' },
    { value: 'sonnet', resolvedModel: 'claude-sonnet-5-5', displayName: 'Sonnet', description: 'Sonnet 5.5 · Most efficient for simpler tasks' },
    { value: 'haiku', resolvedModel: 'claude-haiku-5-5', displayName: 'Haiku', description: 'Haiku 5.5 · Fastest for quick answers' },
  ].map((model) => ({ ...model, supportedEffortLevels: Scene.EFFORT_LEVELS }));

  // The scene's name, for taking its pictures alone (see pictures.ts).
  abstract readonly name: string;

  private readonly endings: (() => unknown)[] = [];

  // Takes every picture of the scene, then closes its app and deletes its folders.
  async take() {
    try {
      await this.play(AppFolders.make(this));
    } finally {
      for (const ending of this.endings) await ending();
    }
  }

  // Has done run once the scene ends, as AppFolders asks of what it makes folders for.
  after(done: () => unknown) {
    this.endings.push(done);
  }

  // Starts the app in folders, and does in it what its pictures show, taking each.
  protected abstract play(folders: AppFolders): Promise<void>;

  // Takes what frame says of app's page, as images/<name>.webp, with the mouse out of the way
  // unless it's pointing at what the picture is of.
  protected async picture(app: App, name: string, frame?: PictureFrame, { pointing = false }: { pointing?: boolean } = {}) {
    const picture = await app.picture(frame, { pointing, timers: [Scene.THINKING_ROW] });
    fs.writeFileSync(path.join(Scene.IMAGES, `${name}.webp`), picture);
  }

  // Takes what narrow screens, such as a phone's, get in place of the picture called name (see
  // Picture): the page beside the sidebar, or the chat, in a window height high, and width wide, or
  // the narrowest that the app has. The window stays so.
  protected async narrowPicture(app: App, name: string, height: number, width = App.NARROWEST) {
    await app.resize(width, height);
    await this.picture(app, `${name}-narrow`, Scene.PANEL);
  }

  // Starts the app in folders with options (see AppOptions), in a window of width by height, with
  // Claude Code's models in its pickers. It opens with a session, where new sessions are set to
  // start at Medium, the models' own default, as the mock claude would start them at Max.
  protected static async startApp(folders: AppFolders, options: AppOptions, width: number, height: number) {
    const app = await folders.startApp({ models: Scene.MODELS, ...options });
    await app.resize(width, height);
    await app.click({ selector: 'button', pattern: /^Effort: / });
    await app.click({ selector: '[role="menuitem"]', pattern: /^Default for new sessions/ });
    await app.click({ selector: '[role="menuitemradio"]', pattern: /^Medium/, within: { selector: '[role="group"][aria-label="Default for new sessions"]' } });
    await app.find({ selector: '[role="menuitem"]', pattern: /^Default for new sessions.*Medium$/ });
    await app.press('Escape');
    await app.waitUntilGone({ selector: '[role="menu"]' });
    return app;
  }

  // A session's row in the sidebar, by its title.
  protected static row(title: string) {
    return { selector: '[data-tab-row]', pattern: new RegExp(`^${title}`) };
  }
}
