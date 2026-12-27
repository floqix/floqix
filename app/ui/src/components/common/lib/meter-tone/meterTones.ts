import { AccentBlueMeterTone } from './accentBlueMeterTone';
import { CautionMeterTone } from './cautionMeterTone';
import { DestructiveMeterTone } from './destructiveMeterTone';
import type { MeterTone } from './meterTone';
import { PassiveMeterTone } from './passiveMeterTone';
import { PrimaryMeterTone } from './primaryMeterTone';
import { SuccessMeterTone } from './successMeterTone';
import { WarningMeterTone } from './warningMeterTone';

// One of each MeterTone, for what draws a MeterBar to name the colour of each part, as in
// { value: memory, tone: MeterTones.PASSIVE }, and a legend's dot to take the same fill.
export class MeterTones {
  static readonly SUCCESS: MeterTone = new SuccessMeterTone();
  static readonly CAUTION: MeterTone = new CautionMeterTone();
  static readonly WARNING: MeterTone = new WarningMeterTone();
  static readonly DESTRUCTIVE: MeterTone = new DestructiveMeterTone();
  static readonly ACCENT_BLUE: MeterTone = new AccentBlueMeterTone();
  static readonly PRIMARY: MeterTone = new PrimaryMeterTone();
  static readonly PASSIVE: MeterTone = new PassiveMeterTone();
}
