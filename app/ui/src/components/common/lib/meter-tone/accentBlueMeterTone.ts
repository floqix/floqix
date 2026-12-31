import { MeterTone } from './meterTone.ts';

// The accent blue, such as a usage limit while there's room, or the speech model's
// download.
export class AccentBlueMeterTone extends MeterTone {
  readonly fillClass = 'bg-accent-blue';
}
