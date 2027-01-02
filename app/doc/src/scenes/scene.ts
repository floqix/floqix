import fs from 'node:fs';
import path from 'node:path';
import { App } from '../../../../e2e/lib/app/app.ts';
import type { PictureFrame } from '../../../../e2e/lib/app/interfaces/PictureFrame.ts';
import type { Target } from '../../../../e2e/lib/app/interfaces/Target.ts';
import { AppFolders } from '../../../../e2e/lib/app-folders/appFolders.ts';
import type { AppOptions } from '../../../../e2e/lib/interfaces/AppOptions.ts';

// A scene that some of the documentation's pictures are taken in: the app, started as the
// end-to-end tests start it, hidden, in folders of its own and with a mock claude, with work
// staged in it, and what's done there from one picture to the next. So the pictures show the real
// app, cost nothing, come out the same each time, and have nothing of yours in them.
export abstract class Scene {
  // How far the ring is from fields, which have their labels at its edge.
  protected static readonly FIELDS_RING_GAP = 6;
  // The top of the dialog that's open, from its title to the ✕ that closes it.
  protected static readonly DIALOG_HEADER: Target[] = [{ selector: '[role="dialog"] h2' }, { selector: 'svg', within: { selector: '[role="dialog"] button', name: 'Close' } }];
  // A ring around the address and the port, in the dialog that sets a container or an SSH host up.
  protected static readonly ADDRESS_FIELDS: PictureFrame = { ring: [{ selector: '[role="dialog"] label', name: 'Address' }, { selector: '[role="dialog"] input', nth: 1 }], ringGap: Scene.FIELDS_RING_GAP };
  // A ring around the name and the folder of a new project, down to what's said under the folder, in
  // its dialog.
  protected static readonly PROJECT_FIELDS: PictureFrame = { ring: [{ selector: '[role="dialog"] label', name: 'Name' }, { selector: '[role="dialog"] input', nth: 1 }, { selector: '[role="dialog"] p[id$="-note"]' }], ringGap: Scene.FIELDS_RING_GAP };
  // What a picture shows of the page beside the sidebar, or of the chat.
  protected static readonly PANEL: PictureFrame = { of: [{ selector: 'main' }] };
  // How wide the window is for that to be as wide as the documentation has room for: under a step, and
  // anywhere else on a page.
  protected static readonly STEP_WINDOW_WIDTH = 864;
  protected static readonly PAGE_WINDOW_WIDTH = 908;
  // The narrowest window with the whole width of the sidebar, where a project's name fits beside its
  // host's.
  protected static readonly SESSION_WINDOW_WIDTH = 688;
  // The folder that a picture shows of a project on the local machine, in place of its real one, which
  // is a temporary one in your user's folder.
  protected static readonly LOCAL_FOLDER = 'C:\\code\\shop';
  // What one shows of the projects in the sidebar.
  protected static readonly PROJECTS: PictureFrame = { of: [{ selector: 'section[aria-label="Projects"]' }], padding: 8 };
  // The text box.
  protected static readonly TEXT_BOX = { selector: 'form:has([aria-label="Prompt"])' };

  // The window that a dialog's picture is taken in, which has room for every dialog of the app, and the
  // one for narrow screens, narrower than the app's own can be, where the dialog comes out about as wide
  // as it's shown there.
  private static readonly DIALOG_WINDOW = { width: 1000, height: 900 };
  private static readonly NARROW_DIALOG_WINDOW = { width: 392, height: 900 };
  // How much of a dialog shows around its parts, in a picture of some of them: no more than there is
  // before its edges, and before the next step.
  private static readonly DIALOG_PADDING = 13;
  // How far inside its edges the whole of one is taken for narrow screens, where its corners are
  // rounder than in any window that the app can have.
  private static readonly DIALOG_INSET = 8;
  // The windows that the parts of a page are taken in, for a step and for narrow screens, so high that
  // nothing scrolls, and how much of the page shows around them: what there is before its left edge.
  private static readonly PARTS_WINDOW = { width: Scene.STEP_WINDOW_WIDTH, height: 800 };
  private static readonly NARROW_PARTS_WINDOW = { width: App.NARROWEST, height: 800 };
  private static readonly PARTS_PADDING = 16;

  // The folder of the documentation's pictures.
  protected static readonly IMAGES = path.join(import.meta.dirname, '..', '..', 'images');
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

  // Whether it can be played on this system, as almost every scene can on any.
  canPlay() {
    return true;
  }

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

  // Takes the dialog that's open, the one on top when there are two, or only the parts of it that
  // frame is of, with frame's ring, then again as narrow screens get it. The window then has room for
  // any dialog.
  protected async dialogPicture(app: App, name: string, { of: parts, ...ring }: PictureFrame) {
    const of = parts ?? [{ selector: '[role="dialog"]', nth: -1 }];
    await app.resize(Scene.NARROW_DIALOG_WINDOW.width, Scene.NARROW_DIALOG_WINDOW.height);
    await this.picture(app, `${name}-narrow`, { of, padding: parts ? Scene.DIALOG_PADDING : -Scene.DIALOG_INSET, ...ring });
    await app.resize(Scene.DIALOG_WINDOW.width, Scene.DIALOG_WINDOW.height);
    await this.picture(app, name, { of, padding: parts ? Scene.DIALOG_PADDING : 0, ...ring });
  }

  // Takes the parts of a page that frame is of, with some of the page around them, in a window of the
  // size given, then what narrowFrame says of it for narrow screens, in a narrowWindow, which stays.
  protected async partsPicture(app: App, name: string, frame: PictureFrame, { window = Scene.PARTS_WINDOW, narrowWindow = Scene.NARROW_PARTS_WINDOW, narrowFrame = frame } = {}) {
    await app.resize(window.width, window.height);
    await this.picture(app, name, { padding: Scene.PARTS_PADDING, ...frame });
    await app.resize(narrowWindow.width, narrowWindow.height);
    await this.picture(app, `${name}-narrow`, { padding: Scene.PARTS_PADDING, ...narrowFrame });
  }

  // Takes the top of a project's own page, which is open, down to its tabs, with a ring around the
  // button that opens a session in the project.
  protected async newSessionPicture(app: App, name: string) {
    await this.partsPicture(app, name, { of: [{ selector: 'main header' }, { selector: 'main [role="tablist"]' }], ring: [{ selector: 'main button', name: 'New session' }] });
  }

  // Takes what narrow screens, such as a phone's, get in place of the picture called name (see
  // Picture): the page beside the sidebar, or the chat, in a window height high, and width wide, or
  // the narrowest that the app has, with a ring around what ring points at. The window stays so.
  protected async narrowPicture(app: App, name: string, height: number, { width = App.NARROWEST, ...ring }: PictureFrame = {}) {
    await app.resize(width, height);
    await this.picture(app, `${name}-narrow`, { ...Scene.PANEL, ...ring });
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

  // A project's row in the sidebar, by its name.
  protected static projectRow(name: string) {
    return { selector: '[data-project-row]', pattern: new RegExp(`^${name}`) };
  }

  // A button in the dialog that's open, by what its text starts with.
  protected static dialogButton(text: string) {
    return { selector: '[role="dialog"] button', pattern: new RegExp(`^${text}`) };
  }

  // One of the numbered steps of the dialog that sets a container or an SSH host up, from its number
  // to the last of what's in it.
  protected static setupStep(number: number): Target[] {
    const within = { selector: '[role="dialog"] li', pattern: new RegExp(`step ${number}: `, 'i') };
    return [{ selector: 'li > div > :first-child', within }, { selector: 'li > div:last-child > :last-child', within }];
  }
}
