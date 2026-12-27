import { MeterSize } from './meterSize';

// A bar 8px tall, such as the CPU's and memory's in a session's side panel, with its
// parts 2px apart, and each at least 4px wide while there's any of it.
export class LargeMeterSize extends MeterSize {
  readonly heightClass = 'h-2';
  readonly partMinWidthClass = 'min-w-1';
  readonly partGapClass = 'ml-0.5';
}
