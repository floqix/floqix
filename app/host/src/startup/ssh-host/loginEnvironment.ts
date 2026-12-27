// The environment that a terminal of the user's has on an SSH host (see "On an SSH host" in
// CLAUDE.md, beside src/). The host server runs there as a systemd service, which starts with
// next to none of it, so it asks the user's shell what a login sets, and takes that on
// (enter). claude, and the commands, MCP servers and hooks it runs, then find what they do in
// the user's own terminal: the programs on their PATH, such as a Node from nvm, and variables
// such as a proxy's or an API key.
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import os from 'node:os';
import path from 'node:path';
import type { EnvironmentVariables } from '../../interfaces/EnvironmentVariables.ts';

export class LoginEnvironment {
  // How long the shell has to answer, in ms. One whose startup files wait for something, or
  // start another program in the shell's place, never does.
  private static readonly SHELL_MS = 10_000;

  // The variables that say how the shell itself was started, and how this program was, which
  // are nothing to what runs after them.
  private static readonly LEFT_OUT = [
    '_',
    'SHLVL',
    'PWD',
    'OLDPWD',
    'HOST_SERVER_SOCKET',
    'HOST_SERVER_DATA',
    'HOST_SERVER_BROWSER',
    'HOST_SERVER_KIND',
    'HOST_SERVER_LOGIN',
    'HOST_SERVER_COMMAND',
    'HOST_SERVER_SSHD_CONFIG',
    'HOST_SERVER_SSH_PORT',
    'HOST_SERVER_BUILD',
    'HOST_SERVER_UPDATE_CLAUDE',
    'HOST_SERVER_VERSION',
    'HOST_SERVER_ARCHIVE',
  ];

  // Takes on the user's environment in place of this program's own, for all it runs from now
  // on. When their shell doesn't say what that is, it keeps its own, so claude still runs.
  static async enter() {
    const environment = (await LoginEnvironment.ofShell(os.userInfo().shell)) ?? LoginEnvironment.own();
    const taken = LoginEnvironment.withInstalledPrograms(environment);
    for (const name of Object.keys(process.env)) delete process.env[name];
    Object.assign(process.env, taken);
  }

  // What shell, given by its path, sets as the user logs in to a terminal, or null when it
  // doesn't say within limitMs. It's asked to print this once it has read its startup files,
  // between two delimiters, as those may print something too.
  static ofShell(shell: string | null, limitMs = LoginEnvironment.SHELL_MS): Promise<EnvironmentVariables | null> {
    if (!shell) return Promise.resolve(null);
    const delimiter = crypto.randomUUID();
    const delimited = new RegExp(`${delimiter}(\\{.*\\})${delimiter}`, 's');
    const print = `'${process.execPath}' -p '"${delimiter}" + JSON.stringify(process.env) + "${delimiter}"'`;
    const answer = Promise.withResolvers<EnvironmentVariables | null>();
    // It leads a group of its own, so that all it started can end with it, and has no
    // terminal, which a shell that thinks it has one could stop to wait for.
    const child = spawn(shell, ['-ilc', print], { detached: true, stdio: ['ignore', 'pipe', 'ignore'], env: LoginEnvironment.own() });
    let printed = '';
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk: string) => {
      printed += chunk;
      const [, json] = delimited.exec(printed) ?? [];
      if (json !== undefined) answer.resolve(LoginEnvironment.without(JSON.parse(json)));
    });
    child.once('error', () => answer.resolve(null));
    child.once('close', () => answer.resolve(null));
    const late = setTimeout(() => {
      LoginEnvironment.endGroup(child.pid);
      answer.resolve(null);
    }, limitMs);
    return answer.promise.finally(() => {
      clearTimeout(late);
      // Something its startup files left running, such as an SSH agent, may keep its output
      // open, and this program with it.
      child.stdout.destroy();
      child.unref();
    });
  }

  // Ends a shell that timed out, whose process is pid, with all it started.
  private static endGroup(pid?: number) {
    if (pid === undefined) return;
    try {
      process.kill(-pid, 'SIGKILL');
    } catch {
      // It ended meanwhile.
    }
  }

  // This program's own environment.
  private static own() {
    return LoginEnvironment.without(process.env);
  }

  // environment without the variables that are left out.
  private static without(environment: NodeJS.ProcessEnv): EnvironmentVariables {
    const kept = Object.entries(environment).filter(([name]) => !LoginEnvironment.LEFT_OUT.includes(name));
    return Object.fromEntries(kept.map(([name, value]) => [name, value ?? '']));
  }

  // environment with ~/.local/bin on its PATH, where Anthropic's installer puts claude, as
  // many systems add that only to a login that comes after it was made.
  private static withInstalledPrograms(environment: EnvironmentVariables): EnvironmentVariables {
    const folder = path.join(os.homedir(), '.local', 'bin');
    const folders = (environment.PATH ?? '').split(path.delimiter).filter(Boolean);
    return folders.includes(folder) ? environment : { ...environment, PATH: [folder, ...folders].join(path.delimiter) };
  }
}
