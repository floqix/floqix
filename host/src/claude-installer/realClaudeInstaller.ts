// Anthropic's own installer of Claude Code, which the host server runs where there's no
// claude yet (see install in Requests), as neither the container's image nor the app has
// Claude Code in it: `curl -fsSL https://claude.ai/install.sh | bash`, as
// https://code.claude.com/docs/en/setup gives it. It installs Claude Code for the user it
// runs as, in ~/.local, checking what it downloads, from the release channel that Claude
// Code's settings name, which is stable in the container (see packaging/container/Dockerfile,
// beside src/).
import { ClaudeInstaller } from './claudeInstaller.ts';

export class RealClaudeInstaller extends ClaudeInstaller {
  // The line printed once the installer's script has been downloaded. The app looks for it,
  // so it can't change without the app.
  static readonly DOWNLOADED = "Downloaded Anthropic's installer.";

  protected readonly program = 'bash';
  // The script is downloaded whole before any of it runs, so a download that fails ends it
  // with curl's exit code and error, where bash, given nothing to run by the pipe above,
  // would exit as if it had worked. Once it has come, a line says so, which the app shows as
  // a step done (see ClaudeInstaller in the app's claudeInstaller.main.ts), as the script
  // itself prints nothing until it sets Claude Code up.
  protected readonly programArgs = ['-c', `installer=$(curl -fsSL https://claude.ai/install.sh) && echo "${RealClaudeInstaller.DOWNLOADED}" && exec bash -c "$installer"`];
}
