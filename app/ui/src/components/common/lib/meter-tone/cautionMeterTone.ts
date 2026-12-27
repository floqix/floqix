import { MeterTone } from './meterTone';

// Amber, such as a usage limit coming up.
export class CautionMeterTone extends MeterTone {
  readonly fillClass = 'bg-caution';
}
