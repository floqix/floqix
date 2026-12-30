import { MeterTone } from './meterTone.ts';

// The red, such as a usage limit that's reached, or a host's disk or memory that failed
// its check.
export class DestructiveMeterTone extends MeterTone {
  readonly fillClass = 'bg-destructive';
}
