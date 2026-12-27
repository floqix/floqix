import { OutsideEvent } from './outsideEvent.main.ts';

// Anthropic's installer being downloaded, on a remote host or in the container (see OutsideEvent).
export class InstallerDownloadedEvent extends OutsideEvent {
  readonly name = 'installer-downloaded';
}
