// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the command that starts the app's local backend (see LocalBackend): the host
// server's file, on the program the app itself runs on.
//
// This is the one place where that depends on the operating system, as the user agreed. An
// AppImage, on Linux, runs from a mount of itself, which goes as the app quits, and whatever
// still runs from there ends with a SIGBUS. So from an AppImage, the backend is started from
// the AppImage's own file, which gives it a mount of its own for as long as it runs, as Orca
// does. Everywhere else it runs from the installed app's files, which stay.
import path from 'node:path';

export class BackendProgram {
  readonly command: string;
  readonly args: string[];

  private constructor(command: string, args: string[]) {
    this.command = command;
    this.args = args;
  }

  // The command for the host server's file at server, in an app that runs on the program
  // runtime with the environment env. In an AppImage, that has the AppImage's file (APPIMAGE)
  // and its mount (APPDIR). One that's extracted rather than mounted, as where there's no
  // FUSE, has no mount to lose.
  static of(runtime: string, server: string, env: NodeJS.ProcessEnv) {
    const { APPIMAGE: file, APPDIR: mount } = env;
    if (!file || !mount || !path.posix.basename(mount).startsWith('.mount_')) return new BackendProgram(runtime, [server]);
    return new BackendProgram(file, BackendProgram.argsInMount(path.posix.relative(mount, server)));
  }

  // The arguments that have an AppImage run its file at server, a path in its mount, which is
  // known only once it has mounted. Its start script adds --no-sandbox for Chromium where it
  // isn't among the arguments, before them all, where Node takes it for an option it doesn't
  // know and stops: so it's there already, after the --, where Node leaves it alone.
  private static argsInMount(server: string) {
    const url = `require('node:url').pathToFileURL(require('node:path').join(process.env.APPDIR, ${JSON.stringify(server)})).href`;
    return ['-e', `import(${url})`, '--', '--no-sandbox'];
  }
}
