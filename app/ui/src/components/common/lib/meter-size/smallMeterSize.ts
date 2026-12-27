import { MeterSize } from './meterSize';

// A bar 4px tall, such as a host's disk on its page, or a process's memory on the
// Performance page.
export class SmallMeterSize extends MeterSize {
  readonly heightClass = 'h-1';
  readonly partMinWidthClass = '';
  readonly partGapClass = '';
}
