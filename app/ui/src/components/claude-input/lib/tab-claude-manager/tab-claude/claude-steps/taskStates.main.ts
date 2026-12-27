// Runs in the main process (see the top of main.ts): the state of what Claude runs as a
// task, a subagent or a command in the background, as the chat shows it, from what claude
// says of the task.
import type { AgentDetails, BackgroundCommand } from '../../../../../../lib/bridge.ts';

export class TaskStates {
  // A subagent's state, from how claude says its task ended, or is: 'completed',
  // 'failed', 'killed' or 'stopped', and 'running' while it works.
  static ofSubagent(status: string | undefined): AgentDetails['state'] {
    switch (status) {
      case 'running':
        return 'working';
      case 'completed':
        return 'finished';
      case 'failed':
        return 'failed';
      case 'killed':
      case 'stopped':
        return 'stopped';
      default:
        return undefined;
    }
  }

  // A command's state, from how claude says its task ended, or is (status: 'completed',
  // 'failed', 'killed' or 'stopped', and 'running' while it runs), and its exit code,
  // when claude has said it: one that completed with a code other than 0 failed.
  static ofCommand(status: string | undefined, exitCode: number | undefined): BackgroundCommand['state'] | undefined {
    switch (status) {
      case 'running':
        return 'running';
      case 'completed':
        return exitCode ? 'failed' : 'finished';
      case 'failed':
        return 'failed';
      case 'killed':
      case 'stopped':
        return 'stopped';
      default:
        return undefined;
    }
  }
}
