// Runs in the main process (see the top of main.ts): the checkpoints that claude keeps of the
// files Claude changes, how each was at each message of a conversation (see
// ClaudeCommand.environment in claudeCommand.main.ts). A rollback restores the files from them
// (see 'claude:rollback' in ClaudeInput.main.ts). It needs nothing of Electron's, so the test
// beside it can load it.
import type { RollbackPreview } from '../../../../lib/bridge.ts';
import { ChildProcessClaudeCli } from '../../../../lib/claude-cli/childProcessClaudeCli.main.ts';
import { ClaudeClient } from '../../../../lib/claude-client/claudeClient.main.ts';
import type { Rewind } from '../../../../lib/claude-client/interfaces/Rewind.main.ts';
import type { OneOffProblem } from '../../../../lib/interfaces/OneOffProblem.main.ts';
import { OneOffClaude } from '../../../../lib/oneOffClaude.main.ts';
import { PageInput } from '../pageInput.main.ts';
import { RewindPreview } from './rewindPreview.main.ts';

// Where in a conversation to restore the files to: how they were when claude took in the
// message with the ID messageId, in the session sessionId, which works in the folder cwd, or
// without one, where the app started. The IDs come from the page.
type RewindPoint = { sessionId: string; messageId: string; cwd?: string };

export class FileCheckpoints {
  // How long claude has to answer before it times out: it answers in a second or two,
  // without calling the model.
  private static readonly ANSWER_MS = 60_000;

  // What a rollback to point would do to the files, for its confirmation, from a dry run,
  // which changes nothing.
  static async preview(point: RewindPoint): Promise<RollbackPreview> {
    return RewindPreview.of(await FileCheckpoints.rewind(point, true), point.cwd ?? process.cwd());
  }

  // Restores the files Claude changed to how they were at point, and resolves with why it
  // couldn't, or undefined once it has.
  static async restore(point: RewindPoint) {
    return (await FileCheckpoints.rewind(point, false)).error;
  }

  // Restores the files Claude changed to how they were at point, as Claude Code's rewind does
  // in a terminal; or, with dryRun, only says which files that would change. Resolves with
  // what came of it (see Rewind).
  //
  // A claude of its own resumes the session in that folder and does it, without calling
  // the model (see OneOffClaude). claude keeps a checkpoint before Claude first changes each
  // file after each message you send (see ClaudeCommand.environment in
  // claudeCommand.main.ts), and restores every file it has a checkpoint of: one Claude
  // created since goes, and one it changed gets its contents back. A file changed only by
  // a command Claude ran isn't one of them. A file in the session's folder is restored in
  // cwd, as claude keeps its path from the folder, so a fork's rollback restores its own
  // worktree's copies.
  private static async rewind({ sessionId, messageId, cwd }: RewindPoint, dryRun: boolean): Promise<Rewind> {
    if (!PageInput.isId(sessionId) || !PageInput.isId(messageId)) return { error: "The app couldn't tell which message to go back to." };
    const cli = new ChildProcessClaudeCli([...ClaudeClient.ARGS, '--resume', sessionId], cwd);
    const { answer, problem } = await OneOffClaude.ask(cli, (claude) => claude.rewindFiles(messageId, { dryRun }), FileCheckpoints.ANSWER_MS);
    return problem ? { error: FileCheckpoints.whyNot(problem) } : answer;
  }

  // Why claude couldn't restore the files when it didn't answer (problem), such as a session
  // that isn't there, in claude's words when it gave some.
  private static whyNot(problem: OneOffProblem) {
    if (problem.late) return "Claude didn't answer in time.";
    if (problem.error) return problem.error.code === 'ENOENT' ? 'Could not find the claude command. Is Claude Code installed?' : problem.error.message;
    return problem.failure || problem.stderr?.trim() || `claude exited with code ${problem.code} without restoring the files.`;
  }
}
