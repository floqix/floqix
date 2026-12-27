import { LargeMeterSize } from './largeMeterSize';
import { MediumMeterSize } from './mediumMeterSize';
import type { MeterSize } from './meterSize';
import { SmallMeterSize } from './smallMeterSize';

// One of each MeterSize, for what draws a MeterBar to name its size, as in
// <MeterBar size={MeterSizes.SMALL}>.
export class MeterSizes {
  static readonly SMALL: MeterSize = new SmallMeterSize();
  static readonly MEDIUM: MeterSize = new MediumMeterSize();
  static readonly LARGE: MeterSize = new LargeMeterSize();
}
