import { MeterTone } from './meterTone.ts';

// Light grey, such as the rest of the system's part of the bars in a session's side
// panel, or how much of a host's disk or memory is taken.
export class PassiveMeterTone extends MeterTone {
  readonly fillClass = 'bg-passive';
}
