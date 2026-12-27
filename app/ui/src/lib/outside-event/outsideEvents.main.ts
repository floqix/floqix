// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: each thing that can happen outside an app started with --mock-hosts (see
// OutsideEvent).
import { ClaudeCodeDownloadedEvent } from './claudeCodeDownloadedEvent.main.ts';
import { ClaudeCodeSetUpEvent } from './claudeCodeSetUpEvent.main.ts';
import { CommandRanEvent } from './commandRanEvent.main.ts';
import { DockerRunningEvent } from './dockerRunningEvent.main.ts';
import { DownloadedEvent } from './downloadedEvent.main.ts';
import { InstallerDownloadedEvent } from './installerDownloadedEvent.main.ts';
import { RestartedEvent } from './restartedEvent.main.ts';
import { SignedInEvent } from './signedInEvent.main.ts';
import { StartedEvent } from './startedEvent.main.ts';
import { UpdatedEvent } from './updatedEvent.main.ts';

export class OutsideEvents {
  static readonly DOCKER_RUNNING = new DockerRunningEvent();
  static readonly DOWNLOADED = new DownloadedEvent();
  static readonly STARTED = new StartedEvent();
  static readonly COMMAND_RAN = new CommandRanEvent();
  static readonly INSTALLER_DOWNLOADED = new InstallerDownloadedEvent();
  static readonly CLAUDE_CODE_DOWNLOADED = new ClaudeCodeDownloadedEvent();
  static readonly CLAUDE_CODE_SET_UP = new ClaudeCodeSetUpEvent();
  static readonly SIGNED_IN = new SignedInEvent();
  static readonly UPDATED = new UpdatedEvent();
  static readonly RESTARTED = new RestartedEvent();
}
