// git, run for what works in a repository, such as Worktrees: with its own environment and
// errors, and what it says of a worktree and of the repository the worktree belongs to.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { Environment } from '../protocol/interfaces/Environment.ts';
import { GitError } from './gitError.ts';

export class Git {
  // How the line starts that says why git failed, which warnings can come before.
  private static readonly FATAL = 'fatal: ';

  // What that line says where there's no repository after all, as in a worktree whose repository isn't
  // there, in English, as git says it in the C locale (see tracks).
  private static readonly NO_REPOSITORY = /not a git repository/;

  // Runs git with args in the folder cwd, with env added to its environment, and resolves
  // with what it printed, trimmed, or rejects with a GitError, whose message is the line
  // git gave as the reason, short enough for the Fork button's tooltip. Given timeoutMs, it
  // stops git, and rejects, once that's taken so long.
  //
  // git starts in the home folder, and goes to cwd itself (-C), as cwd can be in a project that
  // someone else made. Windows looks for a program in the folder it's to start in before it looks
  // on the PATH, so from cwd it would run a git.exe that the project brought along.
  static run(cwd: string, args: string[], env: Environment = {}, timeoutMs?: number) {
    return new Promise<string>((resolve, reject) => {
      const child = spawn('git', ['-C', cwd, ...args], {
        cwd: os.homedir(),
        env: { ...Git.environment(), ...env },
        stdio: ['ignore', 'pipe', 'pipe'],
        windowsHide: true,
        timeout: timeoutMs,
      });
      let output = '';
      let errors = '';
      child.stdout.setEncoding('utf8');
      child.stderr.setEncoding('utf8');
      child.stdout.on('data', (chunk: string) => (output += chunk));
      child.stderr.on('data', (chunk: string) => (errors += chunk));
      child.on('error', (error: NodeJS.ErrnoException) => reject(new GitError(error.message, undefined, error.code === 'ENOENT')));
      child.on('close', (code) => {
        if (code === 0) resolve(output.trim());
        else reject(new GitError(Git.reasonIn(errors) || `git ${args[0]} exited with code ${code}`, code ?? undefined));
      });
    });
  }

  // The line of errors, what git printed on stderr, that says why it failed, or else the first.
  private static reasonIn(errors: string) {
    const lines = errors.trim().split(/\r?\n/);
    return lines.find((line) => line.startsWith(Git.FATAL)) ?? lines[0];
  }

  // git's environment: that of the program running this, without the variables that would
  // point git at another repository or index than the folder it runs in, as a git hook or a
  // terminal can set.
  private static environment() {
    return Object.fromEntries(
      Object.entries(process.env).filter(
        ([name]) => !['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_COMMON_DIR', 'GIT_PREFIX'].includes(name.toUpperCase()),
      ),
    );
  }

  // Whether the repository that the folder cwd is in has a file at name there, or in the folder of
  // that name, written in capitals or not, as Windows and macOS find it either way. Where there's
  // no repository, or no git, none has. Rejects where git can't tell, as when it can't read the
  // repository's index, with why.
  //
  // The app asks this of a project as it opens it, whoever made it. So git answers for a repository
  // that another user owns too, as one that's mounted into a container can be, which it otherwise
  // refuses to read (safe.directory), as most versions before 2.38 do all the same. And it starts
  // nothing that a repository can name for it to: a program that watches its files
  // (core.fsmonitor), or one that fetches what it lacks.
  static async tracks(cwd: string, name: string) {
    if (!Git.isInCheckout(cwd)) return false;
    const args = ['-c', 'safe.directory=*', '-c', 'core.fsmonitor=false', 'ls-files', '--', `:(icase)${name}`];
    try {
      return (await Git.run(cwd, args, { LC_ALL: 'C', GIT_NO_LAZY_FETCH: '1' })) !== '';
    } catch (error) {
      if (error instanceof GitError && (error.missing || Git.NO_REPOSITORY.test(error.message))) return false;
      throw error;
    }
  }

  // Whether the folder cwd, or one above it, has the .git of a repository's checkout. Where none has,
  // there's nothing to ask git, which on a Mac without Apple's developer tools asks the user to
  // install them.
  private static isInCheckout(cwd: string) {
    const isIn = (folder: string): boolean => fs.existsSync(path.join(folder, '.git')) || (path.dirname(folder) !== folder && isIn(path.dirname(folder)));
    return fs.existsSync(cwd) && isIn(fs.realpathSync.native(cwd));
  }

  // Whether git, run in the folder cwd, ignores a path there, given as the last of args,
  // after any options for git check-ignore.
  static async isIgnored(cwd: string, args: string[]) {
    try {
      await Git.run(cwd, ['check-ignore', '--quiet', ...args]);
      return true;
    } catch (error) {
      // 1 says the path isn't ignored; anything else is a failure.
      if (error instanceof GitError && error.code === 1) return false;
      throw error;
    }
  }

  // The folder of the repository's main checkout, from the folder top of one of its
  // worktrees: the first that git lists. A repository with no checkout of its own (a bare
  // one) has none, and then it's top.
  static async mainCheckout(top: string) {
    const [main] = (await Git.run(top, ['worktree', 'list', '--porcelain'])).split(/\r?\n\r?\n/);
    const lines = main.split(/\r?\n/);
    const folder = lines.find((line) => line.startsWith('worktree '))?.slice('worktree '.length);
    return folder && !lines.includes('bare') ? path.resolve(folder) : top;
  }

  // The commit the worktree at top is checked out at, or '' when its branch has none yet.
  static async headOf(top: string) {
    try {
      return await Git.run(top, ['rev-parse', '--verify', '--quiet', 'HEAD']);
    } catch {
      return '';
    }
  }
}
