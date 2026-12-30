import { MeterTone } from './meterTone.ts';

// Near-black, such as a session's part of the bars in its side panel's Performance tab.
export class PrimaryMeterTone extends MeterTone {
  readonly fillClass = 'bg-primary';
}
