// Runs in the main process (see the top of main.ts): how the app starts claude: itself, for a
// question or two (see ChildProcessClaudeCli) or for one of its commands, such as claude mcp
// remove (see run), and through the host server on the local machine, which runs the claude a
// chat works with (see forHostServer). It keeps track of the claude processes it started that
// still run, for the Performance page to measure (see PerformanceMonitor.main.ts).
import { spawn as spawnProcess, type ChildProcess, type SpawnOptionsWithoutStdio } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { ClaudeProgram } from '../../../../host/src/protocol/interfaces/ClaudeProgram.ts';
import type { ClaudeCommandOutcome } from './ClaudeCommandOutcome.main.ts';
import { ClaudeCommandRun } from './claudeCommandRun.main.ts';

export class ClaudeCommand {
  // Claude Code's installer puts claude in ~/.local/bin, which isn't always on PATH.
  private static readonly INSTALLED = path.join(os.homedir(), '.local', 'bin', process.platform === 'win32' ? 'claude.exe' : 'claude');
  private static readonly CLAUDE = fs.existsSync(ClaudeCommand.INSTALLED) ? ClaudeCommand.INSTALLED : 'claude';

  // The variable that has claude keep file checkpoints when it runs for an app (see
  // environment).
  private static readonly CHECKPOINTS = 'CLAUDE_CODE_ENABLE_SDK_FILE_CHECKPOINTING';

  // The variable that has Claude give the options of the questions it asks you previews
  // where they help, such as a mockup of a layout, as plain text for a box in mono, as
  // the Claude Agent SDK asks for them with its toolConfig.askUserQuestion.previewFormat
  // (see environment).
  private static readonly QUESTION_PREVIEWS = 'CLAUDE_CODE_QUESTION_PREVIEW_FORMAT';

  // The claude processes it started that haven't exited yet (see running).
  private static readonly started = new Set<ChildProcess>();

  // The environment claude runs in: the app's (env), without NODE_OPTIONS. The app picks
  // that up from wherever it was started, for Node programs: VS Code's debugger, for one,
  // sets it in VS Code's terminals (Auto Attach). The claude that Claude Code's installer
  // puts in place isn't Node, but it reads NODE_OPTIONS all the same, and given an option
  // it doesn't know, such as the debugger's --inspect-publish-uid, it exits at once and
  // prints nothing. Names are compared in capitals, as on some systems an environment
  // variable's name can be written in any case.
  //
  // It also has claude keep file checkpoints, as Claude Code does when you use it in a
  // terminal: before Claude first changes a file after each message, claude keeps a copy
  // of it, so a rollback can restore the files to how they were at that message (see
  // fileCheckpoints.main.ts). claude keeps none when it runs for an app (-p) unless asked.
  // Claude Code's own settings still have the last word: one that turns checkpoints off
  // (fileCheckpointingEnabled, or CLAUDE_CODE_DISABLE_FILE_CHECKPOINTING) keeps them off.
  //
  // And it has Claude give the options of the questions it asks you previews, in
  // Markdown, which the chat shows beside them (see QuestionStep).
  static environment(env: NodeJS.ProcessEnv = process.env) {
    const kept = Object.entries(env).filter(([name]) => {
      const upper = name.toUpperCase();
      return upper !== 'NODE_OPTIONS' && upper !== ClaudeCommand.CHECKPOINTS && upper !== ClaudeCommand.QUESTION_PREVIEWS;
    });
    return { ...Object.fromEntries(kept), [ClaudeCommand.CHECKPOINTS]: 'true', [ClaudeCommand.QUESTION_PREVIEWS]: 'markdown' };
  }

  // Starts claude with args, in its environment (see environment), with any other
  // options for spawn, such as cwd. windowsHide stops Windows from opening a console
  // window for it. It counts as running until it exits, or fails to start (see running).
  static spawn(args: string[], options: SpawnOptionsWithoutStdio = {}) {
    const child = spawnProcess(ClaudeCommand.CLAUDE, args, { ...options, env: ClaudeCommand.environment(), windowsHide: true });
    ClaudeCommand.started.add(child);
    child.on('exit', () => ClaudeCommand.started.delete(child));
    child.on('error', () => ClaudeCommand.started.delete(child));
    return child;
  }

  // Runs one of Claude Code's commands, given its arguments (args), such as ['plugin', 'list'],
  // which has ms to end, and resolves with what came of it, and never rejects. It runs in the
  // folder cwd: by default your home folder, where claude finds your own settings, and no
  // project's.
  //
  // Of what can keep a program from starting, Node has the child process tell only a few, such as
  // that it isn't there, and throws the rest, such as that claude.exe is in use while an update
  // of it is being written.
  static async run(args: string[], ms: number, cwd = os.homedir()): Promise<ClaudeCommandOutcome> {
    try {
      return await new ClaudeCommandRun(ClaudeCommand.spawn(args, { cwd }), ms).outcome();
    } catch (error) {
      return { stdout: '', said: '', error: error instanceof Error ? error : new Error(String(error)) };
    }
  }

  // The claude that's installed, for the host server on the local machine to run (see
  // LocalHostServer), in the environment the app's own would run in (see environment).
  static forHostServer(): ClaudeProgram {
    const env = Object.fromEntries(Object.entries(ClaudeCommand.environment()).filter((each): each is [string, string] => each[1] !== undefined));
    return { program: ClaudeCommand.CLAUDE, env };
  }

  // The process IDs of the claude processes it started that are still running.
  static running() {
    return [...ClaudeCommand.started].flatMap((child) => (child.pid === undefined ? [] : [child.pid]));
  }
}
