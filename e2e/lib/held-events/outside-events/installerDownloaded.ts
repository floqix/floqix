import { OutsideEvent } from './outsideEvent.ts';

// Anthropic's installer of Claude Code being downloaded.
export class InstallerDownloaded extends OutsideEvent {
  readonly name = 'installer-downloaded';
}
