import { MeterTone } from './meterTone.ts';

// Orange, such as the keys the Performance page found slower.
export class WarningMeterTone extends MeterTone {
  readonly fillClass = 'bg-warning';
}
