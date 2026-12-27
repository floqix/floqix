import { MeterSize } from './meterSize';

// A bar 6px tall, such as a usage limit's on Settings' Usage tab.
export class MediumMeterSize extends MeterSize {
  readonly heightClass = 'h-1.5';
  readonly partMinWidthClass = '';
  readonly partGapClass = '';
}
