// The dev server that `npm run dev` serves the page from (see dev.ts): Vite's, with the
// config in vite.config.ts, which keeps the open page as it is once the code that the app
// reads only as it starts has changed.
//
// That code is the main process's, main.ts, preload.ts, the .main.ts files beside the
// page's parts (see the top of main.ts) and what it runs of the host server's (see
// hostCode), and vite.config.ts, which dev.ts reads as it starts and hands over here (see
// DevServer.create). Once any of it changes, the page's
// code from then on may need what the open app doesn't have, such as a new call through
// preload.ts, so the page takes in no more changes: Vite neither swaps in a change nor
// reloads the page, as it otherwise does when it can't swap one in, such as for a change
// to index.html or a tsconfig, or after it bundles a dependency anew. The page stays as
// it was until you restart the app. That way a change pulled in all at once, page and
// main process together, never reaches the page alone: a page reloaded into it, under a
// main process that doesn't have it, can't even start.
import fs from 'node:fs';
import path from 'node:path';
import { createServer, type Logger, type Plugin, type UserConfig, type ViteDevServer } from 'vite';

// One DevServer watches the code of one server's root, made by DevServer.create.
export class DevServer {
  // How long a change waits before it reaches the page, in ms: long enough for the rest of
  // the files a pull writes, which come in whatever order git writes them, so a change to
  // the code the app reads as it starts is seen first.
  private static readonly SETTLE_MS = 200;

  private readonly root: string;
  // The code the app read as it started (see codeReadAtStart).
  private readonly startedWith: string;
  // Whether it has changed since, which is said once.
  private outdated = false;
  private logger?: Logger;

  private constructor(root: string) {
    this.root = root;
    this.startedWith = DevServer.codeReadAtStart(root);
  }

  // Vite's dev server for the page in root, with config, the one in vite.config.ts as
  // dev.ts read it. Vite is given the config rather than the file (configFile: false), as
  // given the file it restarts itself when the file changes, which reloads the page. Only
  // the local machine can reach the page, on Vite's own port, or the next one that's free
  // when another copy of the app has it.
  static create(root: string, config: UserConfig): Promise<ViteDevServer> {
    const devServer = new DevServer(root);
    return createServer({
      ...config,
      configFile: false,
      root,
      server: { ...config.server, host: '127.0.0.1' },
      plugins: [...(config.plugins ?? []), devServer.keepPage()],
    });
  }

  // Whether the code the app read as it started has changed since (see the top of this
  // file), which is said once.
  private changed() {
    if (!this.outdated && DevServer.codeReadAtStart(this.root) !== this.startedWith) {
      this.outdated = true;
      this.logger?.warn(
        'The code the app reads as it starts has changed, which the open app can only take in as it starts. ' +
          'It stays as it was, taking in no more changes and not reloading, whatever Vite says below, until you restart it ' +
          '(which ends any claude run going on).',
        { timestamp: true },
      );
    }
    return this.outdated;
  }

  // The plugin that holds back each change to the page, and each reload of it, once that
  // code has changed (see the top of this file). Its hooks are arrow functions, as Vite
  // calls them with a this of its own.
  private keepPage(): Plugin {
    return {
      name: 'floqix:keep-page',
      configureServer: (server) => {
        this.logger = server.config.logger;
        this.watchCodeReadAtStart(server);
        this.holdBackReloads(server);
      },
      hotUpdate: {
        order: 'pre',
        handler: async () => {
          await new Promise((resolve) => setTimeout(resolve, DevServer.SETTLE_MS));
          if (this.changed()) return [];
        },
      },
    };
  }

  // Checks whether the code the app read as it started has changed (see changed) each time
  // server sees one of that code's files change, so that it's said at once. Vite watches
  // only the root by itself.
  private watchCodeReadAtStart(server: ViteDevServer) {
    server.watcher.add(DevServer.hostCode(this.root).map((file) => path.join(this.root, file)));
    server.watcher.on('all', (_event, file) => {
      if (DevServer.readAtStart(path.relative(this.root, file))) this.changed();
    });
  }

  // Has each reload of the page that server sends wait as a change does, then go only if
  // that code hasn't changed. Vite reloads the page itself, without asking a plugin first,
  // for a change it can't swap in and after it bundles a dependency anew, and it does so
  // through the page's hot channel, which this sends each reload through.
  private holdBackReloads(server: ViteDevServer) {
    const hot = server.environments.client.hot;
    // send takes a payload, or an event's name and its data. Both pass through here as they
    // came, so what they are doesn't matter.
    const send = hot.send.bind(hot) as (...args: unknown[]) => void;
    // It takes what send takes, and hands it on, so it stands in for each form of it.
    hot.send = ((...args: unknown[]) => {
      if (!DevServer.isFullReload(args[0])) {
        send(...args);
        return;
      }
      setTimeout(() => {
        if (!this.changed()) send(...args);
      }, DevServer.SETTLE_MS);
    }) as typeof hot.send;
  }

  // Whether the file at name, from the root, may hold code that the app reads only as it
  // starts (see the top of this file), as one watched outside the root does.
  private static readAtStart(name: string) {
    return name === 'main.ts' || name === 'preload.ts' || name === 'vite.config.ts' || name.endsWith('.main.ts') || name.startsWith('..');
  }

  // The host server's code that the main process runs too, for the app's event bus and its
  // store (see appEventBus.main.ts), the protocol it speaks with a host server (see
  // hostServerConnection.main.ts), pairing with one (see pairingAttempt.main.ts), and on the
  // local machine, the folder mounted in the app's container (see localContainer.main.ts), the
  // worktrees of forks (see forks.main.ts), the files that Claude asks to write (see
  // sessionFiles.main.ts), the hashes of your skills and plugins (see folderHashes.main.ts), the
  // links to your skills, with what a project has of its own for Claude (see
  // localSessionCustomizations.main.ts), the .floqix folder that earlier versions wrote in a
  // project (see projectFloqixFolder.main.ts), and folders with links in them (see
  // sessionSkillsFolder.main.ts): each file's path from the root.
  private static hostCode(root: string) {
    const events = ['bus-event-store/*', 'bus-events/busEvent', 'bus-events/retention/*', 'event-bus/*'];
    const connections = ['pairing-code/*', 'protocol/*', 'refusal/*'];
    const containers = ['host/container/mountedFolder'];
    const projects = ['floqix-folder/*', 'floqix-folder/skill-links/*', 'mcp-config/*', 'own-customizations/*', 'project-folder/*', 'project-scope/*'];
    const files = ['cache-folder/*', 'copy-hash/*', 'folder/*', 'folder-files/*', 'folder-locks/*', 'folder-paths/*', 'git/*', 'linked-skills/*', 'replacement/*', 'text-files/*', 'worktrees/*'];
    const code = fs.globSync([...events, ...connections, ...containers, ...projects, ...files].map((each) => `../host/src/${each}.ts`), { cwd: root });
    return code.filter((file) => !file.endsWith('.test.ts'));
  }

  // That code as it is now, for the app in root, each file's name and what's in it.
  private static codeReadAtStart(root: string) {
    const files = ['main.ts', 'preload.ts', 'vite.config.ts', ...fs.globSync('src/**/*.main.ts', { cwd: root }), ...DevServer.hostCode(root)].sort();
    return files
      .map((file) => {
        try {
          return `${file}\n${fs.readFileSync(path.join(root, file), 'utf8')}`;
        } catch {
          return file;
        }
      })
      .join('\n');
  }

  // Whether what send was handed first (payload) is Vite's own payload for a reload of the
  // page, rather than another payload, or an event's name, a string, which has no type.
  private static isFullReload(payload: unknown) {
    return typeof payload === 'object' && payload !== null && 'type' in payload && payload.type === 'full-reload';
  }
}
