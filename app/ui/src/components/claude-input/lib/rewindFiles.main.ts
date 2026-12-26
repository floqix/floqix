// Runs in the main process (see the top of main.ts): restoring the files Claude changed
// to how they were at a message of the conversation, for a rollback (see
// 'claude:rollback' in ClaudeInput.main.ts), from the file checkpoints claude keeps (see
// ClaudeCommand.environment in claudeCommand.main.ts). It needs nothing of Electron's, so
// the test beside it can load it.
import { ChildProcessClaudeCli } from '../../../lib/claude-cli/childProcessClaudeCli.main.ts';
import { ClaudeClient, type Rewind } from '../../../lib/claude-client/claudeClient.main.ts';
import { OneOffClaude, type OneOffProblem } from '../../../lib/oneOffClaude.main.ts';

export class RewindFiles {
  // How long claude has to answer before it times out: it answers in a second or two,
  // without calling the model.
  private static readonly ANSWER_MS = 60_000;

  // The ID claude gives the conversation, and the IDs of the messages in it, as the page
  // sends them: UUIDs, which go on claude's command line and in its requests as they are.
  private static readonly UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  // Restores the files Claude changed in the session sessionId, in the folder cwd, to how
  // they were when claude took in the message with the ID messageId, as Claude Code's
  // rewind does in a terminal; or, with dryRun, only says which files that would change.
  // Resolves with what came of it (see Rewind).
  //
  // A claude of its own resumes the session in that folder and does it, without calling
  // the model (see OneOffClaude). claude keeps a checkpoint before Claude first changes each
  // file after each message you send (see ClaudeCommand.environment in
  // claudeCommand.main.ts), and restores every file it has a checkpoint of: one Claude
  // created since goes, and one it changed gets its contents back. A file changed only by
  // a command Claude ran isn't one of them. A file in the session's folder is restored in
  // cwd, as claude keeps its path from the folder, so a fork's rollback restores its own
  // worktree's copies.
  static async rewind({ sessionId, messageId, cwd, dryRun }: { sessionId: string; messageId: string; cwd: string | undefined; dryRun: boolean }): Promise<Rewind> {
    if (!RewindFiles.UUID.test(sessionId) || !RewindFiles.UUID.test(messageId)) {
      return { error: "The app couldn't tell which message to go back to." };
    }
    const cli = new ChildProcessClaudeCli([...ClaudeClient.ARGS, '--resume', sessionId], cwd);
    const { answer, problem } = await OneOffClaude.ask(cli, (claude) => claude.rewindFiles(messageId, { dryRun }), RewindFiles.ANSWER_MS);
    return problem ? { error: RewindFiles.whyNot(problem) } : answer;
  }

  // Why claude couldn't restore the files when it didn't answer (problem), such as a session
  // that isn't there, in claude's words when it gave some.
  private static whyNot(problem: OneOffProblem) {
    switch (problem.kind) {
      case 'late':
        return "Claude didn't answer in time.";
      case 'failed':
        return problem.error.code === 'ENOENT' ? 'Could not find the claude command. Is Claude Code installed?' : problem.error.message;
      case 'ended':
        return problem.failure || problem.stderr.trim() || `claude exited with code ${problem.code} without restoring the files.`;
    }
  }
}
