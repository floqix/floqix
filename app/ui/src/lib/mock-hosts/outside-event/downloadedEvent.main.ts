import { OutsideEvent } from './outsideEvent.main.ts';

// The container's download coming, as Docker downloads its image to the local machine (see OutsideEvent).
export class DownloadedEvent extends OutsideEvent {
  readonly name = 'downloaded';
}
