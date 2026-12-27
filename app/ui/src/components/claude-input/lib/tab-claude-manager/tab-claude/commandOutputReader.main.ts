// Runs in the main process (see the top of main.ts): reads the end of what each command
// claude runs in the background has printed, again and again while it runs, for the line
// under its step (see TabClaude in tabClaude.main.ts). claude reads it from the file the
// command writes to, which costs no tokens.
import type { TaskOutput } from '../../../../../lib/bridge.ts';

export class CommandOutputReader {
  // How often each command's is read: often enough to follow a build or a server as it goes.
  private static readonly EVERY_MS = 2000;

  private readonly commands: () => string[];
  private readonly read: (taskId: string) => Promise<TaskOutput>;
  private readonly onOutput: (taskId: string, output: string) => void;
  // The task IDs of the commands whose output is being read.
  private readonly reading = new Set<string>();
  private readonly timer: NodeJS.Timeout;

  // Reads, from now on, the output of the commands whose task IDs commands gives each time,
  // through read, and hands each one's to onOutput.
  constructor(commands: () => string[], read: (taskId: string) => Promise<TaskOutput>, onOutput: (taskId: string, output: string) => void) {
    this.commands = commands;
    this.read = read;
    this.onOutput = onOutput;
    this.timer = setInterval(() => this.readAll(), CommandOutputReader.EVERY_MS);
  }

  // Reads no more, as claude has ended.
  stop() {
    clearInterval(this.timer);
  }

  // Reads each command's output, one read at a time for each.
  private readAll() {
    for (const taskId of this.commands()) {
      if (this.reading.has(taskId)) continue;
      this.reading.add(taskId);
      void this.read(taskId).then((result) => {
        this.reading.delete(taskId);
        if (result.output !== undefined) this.onOutput(taskId, result.output);
      });
    }
  }
}
