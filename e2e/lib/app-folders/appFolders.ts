import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { App } from '../app/app.ts';
import { Wait } from '../wait.ts';
import { GitRepository } from './gitRepository.ts';
import { LocalEventStore } from './localEventStore.ts';
import type { AppOptions } from '../interfaces/AppOptions.ts';
import type { ChatsByTabId } from '../interfaces/ChatsByTabId.ts';
import type { FoldersOwner } from '../interfaces/FoldersOwner.ts';
import type { FilesByPath } from '../interfaces/FilesByPath.ts';

// The folders one test starts the app in, made empty for it in the system's temporary
// folder: the app's data folder (data), the home folder it sees (home), the folder it
// starts in (start), its temporary folder (temp), where it copies the files attached to a
// message, and whatever the test puts beside them first, such as a project's folder or
// the sessions the app opens with. So the app starts as it does the first time, finds no
// claude (see AppEnvironment), and changes nothing of yours. They're deleted once the
// test ends, with every app started in them closed first, as an app saves its coverage
// as it closes (see App.close).
export class AppFolders {
  // The test's name, for the screenshot an app in them keeps when the test fails (see
  // Screenshots.keepFailed).
  readonly test: string;
  readonly root: string;
  readonly data: string;
  readonly home: string;
  readonly start: string;
  readonly temp: string;
  private readonly apps: App[] = [];
  private openedEventStore?: LocalEventStore;

  private constructor(test: string, root: string) {
    this.test = test;
    this.root = root;
    this.data = this.folder('data');
    this.home = this.folder('home');
    // A session in no project works here, so a fork made from one never makes a
    // worktree in this repository.
    this.start = this.folder('start');
    this.temp = this.folder('temp');
  }

  // New folders for t, such as a test, deleted once it ends.
  static make(t: FoldersOwner) {
    // realpath, as on macOS the temporary folder is a link, and the app names folders
    // as they really are.
    const folders = new AppFolders(t.name, fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-e2e-'))));
    t.after(() => folders.dispose());
    return folders;
  }

  // Starts the app in these folders (see App.start).
  async startApp(options: AppOptions = {}) {
    const app = await App.start(this, options);
    this.apps.push(app);
    return app;
  }

  // The folder at parts, from the root of these folders, made if it isn't there.
  folder(...parts: string[]) {
    const folder = path.join(this.root, ...parts);
    fs.mkdirSync(folder, { recursive: true });
    return folder;
  }

  // Writes text into the file at parts, from the root of these folders, making the folders
  // it's in, and resolves with its path.
  write(parts: string[], text: string) {
    return this.writeBytes(parts, Buffer.from(text));
  }

  // The same, for bytes.
  writeBytes(parts: string[], bytes: Buffer) {
    const file = path.join(this.root, ...parts);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, bytes);
    return file;
  }

  // Deletes the folder at parts, from the root of these folders, with all that's in it, as you could
  // while the app runs.
  remove(...parts: string[]) {
    fs.rmSync(path.join(this.root, ...parts), { recursive: true });
  }

  // Makes a link at parts, from the root of these folders, to the folder to, an absolute path, as
  // a repository can have one: on Windows a junction, which takes no administrator.
  link(parts: string[], to: string) {
    const link = path.join(this.root, ...parts);
    fs.mkdirSync(path.dirname(link), { recursive: true });
    fs.symlinkSync(to, link, 'junction');
  }

  // What the files in the folder at parts hold, from the root of these folders, and in the
  // folders in it: each file's text by its path there, as repository takes them, or none while
  // the folder isn't there. The app can be at work there, so when one has gone by the time it's
  // read, they're all read again.
  files(...parts: string[]): FilesByPath {
    const folder = path.join(this.root, ...parts);
    while (fs.existsSync(folder)) {
      try {
        return AppFolders.filesIn(folder);
      } catch (error) {
        if (!AppFolders.isOfOneGone(error)) throw error;
      }
    }
    return {};
  }

  // A project's folder named name, holding files, each by its path in the folder, and a
  // git repository with them committed, with message as the commit's, so a fork of a
  // session in it gets a worktree. The commit's hash is the same in every run.
  repository(name: string, files: FilesByPath, message = 'Start') {
    const folder = this.folder(name);
    for (const [file, text] of Object.entries(files)) this.write([name, ...file.split('/')], text);
    GitRepository.create(folder, message);
    return folder;
  }

  // The full hash of the latest commit of the repository in folder (see repository), as
  // Claude reports a commit it made there.
  latestCommit(folder: string) {
    return GitRepository.latestCommit(folder);
  }

  // Has the repository in folder (see repository) pushed to url, such as one on GitHub,
  // though nothing is sent there (see GitRepository.push), and gives the full hash of its
  // latest commit.
  push(folder: string, url: string) {
    return GitRepository.push(folder, url);
  }

  // Writes the sessions the app opens with into its data folder, as the app saves them
  // (see SessionStore in app/ui/src/services/session-store/sessionStore.main.ts): tabs,
  // its tabs, projects and hosts, and chats, each tab's conversation by the tab's ID.
  sessions(tabs: object, chats: ChatsByTabId = {}) {
    this.write(['data', 'sessions', 'tabs.json'], JSON.stringify(tabs));
    for (const [id, chat] of Object.entries(chats)) this.write(['data', 'sessions', `${id}.json`], JSON.stringify(chat));
  }

  // The event store of the app's host server on the local machine, in its data folder, for
  // the test to add events to, before the app starts or while it runs.
  eventStore() {
    this.openedEventStore ??= new LocalEventStore(this.data);
    return this.openedEventStore;
  }

  // Closes each app still running in them, then deletes them, once nothing works in them any
  // more: Windows deletes no folder that a process works in, and Chromium's helpers can end
  // after the app has, by many seconds on a busy machine.
  private async dispose() {
    for (const app of this.apps) await app.dispose();
    this.openedEventStore?.close();
    await Wait.until("the last process in the test's folders to end", async () => this.delete(), { interval: 200 });
  }

  // Deletes them, or throws while a process works in one, on Windows.
  private delete() {
    fs.rmSync(this.root, { recursive: true, force: true });
    return true;
  }

  // What files gives, for folder, an absolute path. Throws when one of them goes meanwhile.
  private static filesIn(folder: string): FilesByPath {
    const files = fs.readdirSync(folder, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile());
    const paths = files.map((file) => path.join(file.parentPath, file.name));
    return Object.fromEntries(paths.map((file) => [path.relative(folder, file).split(path.sep).join('/'), fs.readFileSync(file, 'utf8')]));
  }

  // Whether error came of reading a file or a folder that wasn't there any more. Of one that's just
  // being deleted, Windows says that it can't be read (EPERM), so this looks whether it's gone.
  private static isOfOneGone(error: unknown) {
    if (!(error instanceof Error) || !('code' in error) || !('path' in error)) return false;
    return error.code === 'ENOENT' || !fs.existsSync(String(error.path));
  }
}
