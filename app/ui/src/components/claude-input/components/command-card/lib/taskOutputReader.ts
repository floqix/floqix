import { useEffect, useState } from 'react';
import type { TaskOutput } from '@/lib/bridge';

// Reads the end of what a command in the background has printed (see TaskOutput), from
// the claude of the tab that ran it, for the output on the command's card (see
// OutputTail): at once, then again each second while the command runs, as the Claude
// Code extension for VS Code reads it, and once more as it ends.
//
// One TaskOutputReader reads for as long as what it reads stays the same: useTaskOutput
// makes another when the command, its tab or whether it runs changes, and stops the one
// before, so a reading on its way when it stopped goes nowhere.
export class TaskOutputReader {
  // How often the output is read again while the command runs, in ms.
  private static readonly READ_MS = 1000;

  private readonly tabId: number;
  private readonly taskId: string;
  private readonly running: boolean;
  private readonly onRead: (output: TaskOutput) => void;
  // Set once the reader has stopped.
  private stopped = false;
  private timer: ReturnType<typeof setTimeout> | undefined;

  private constructor(tabId: number, taskId: string, running: boolean, onRead: (output: TaskOutput) => void) {
    this.tabId = tabId;
    this.taskId = taskId;
    this.running = running;
    this.onRead = onRead;
  }

  // The end of the output of the command with the task ID taskId, read from the claude
  // of the tab with the ID tabId at once, then each second while it runs (running), and
  // once more when it stops running; undefined until the first reading comes.
  static useTaskOutput(tabId: number, taskId: string | undefined, running: boolean) {
    const [read, setRead] = useState<TaskOutput | undefined>(undefined);
    useEffect(() => {
      if (!taskId) return undefined;
      const reader = new TaskOutputReader(tabId, taskId, running, setRead);
      reader.read();
      return () => reader.stop();
    }, [tabId, taskId, running]);
    return read;
  }

  // Reads the output now, and once it has come, reads it again in a second while the
  // command runs.
  private readonly read = () => {
    window.claude.taskOutput({ tabId: this.tabId, taskId: this.taskId }).then((result) => {
      if (this.stopped) return;
      this.onRead(result);
      if (this.running) this.timer = setTimeout(this.read, TaskOutputReader.READ_MS);
    });
  };

  private stop() {
    this.stopped = true;
    clearTimeout(this.timer);
  }
}
