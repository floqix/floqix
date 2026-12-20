import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { TestContext } from 'node:test';
import { App } from './app.ts';
import type { AppOptions } from './interfaces/AppOptions.ts';

// The folders one test starts the app in, made empty for it in the system's temporary
// folder: the app's data folder (data), the home folder it sees (home), the folder it
// starts in (start), its temporary folder (temp), where it copies the files attached to a
// message, and whatever the test puts beside them first, such as a project's folder or
// the sessions the app opens with. So the app starts as it does the first time, finds no
// claude (see App.environment), and changes nothing of yours. They're deleted once the
// test ends, with every app started in them closed first, as an app saves its coverage
// as it closes (see App.close).
export class AppFolders {
  // The test's name, for the screenshot an app in them takes when the test fails (see
  // App.waitFor).
  readonly test: string;
  readonly root: string;
  readonly data: string;
  readonly home: string;
  readonly start: string;
  readonly temp: string;
  private readonly apps: App[] = [];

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

  // New folders for the test t, deleted once it ends.
  static make(t: TestContext) {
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

  // Writes contents, text or bytes, into the file at parts, from the root of these
  // folders, making the folders it's in, and resolves with its path.
  write(parts: string[], contents: string | Buffer) {
    const file = path.join(this.root, ...parts);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, contents);
    return file;
  }

  // A project's folder named name, holding files, each by its path in the folder, and a
  // git repository with them committed, so a session in it can be forked.
  repository(name: string, files: Record<string, string>) {
    const folder = this.folder(name);
    for (const [file, text] of Object.entries(files)) this.write([name, ...file.split('/')], text);
    // Signed as no one, so it needs nothing of git's settings on this folders.
    const git = (...args: string[]) => {
      const run = spawnSync('git', ['-c', 'user.name=e2e', '-c', 'user.email=e2e@example.com', ...args], { cwd: folder, encoding: 'utf8' });
      if (run.status !== 0) throw new Error(`git ${args.join(' ')} failed: ${run.stderr}`);
    };
    git('init', '--quiet', '--initial-branch=main');
    git('add', '--all');
    git('commit', '--quiet', '--message', 'Start');
    return folder;
  }

  // Writes the sessions the app opens with into its data folder, as the app saves them
  // (see SessionStore in ui/src/lib/sessionStore.main.ts): tabs, its tabs, projects and
  // hosts, and chats, each tab's conversation by the tab's number.
  sessions(tabs: object, chats: Record<number, object> = {}) {
    this.write(['data', 'sessions', 'tabs.json'], JSON.stringify(tabs));
    for (const [id, chat] of Object.entries(chats)) this.write(['data', 'sessions', `${id}.json`], JSON.stringify(chat));
  }

  // Closes each app still running in them, then deletes them.
  private async dispose() {
    for (const app of this.apps) await app.dispose();
    // On Windows, Chromium's helpers can hold a file in it for a moment after the app quits.
    fs.rmSync(this.root, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }
}
