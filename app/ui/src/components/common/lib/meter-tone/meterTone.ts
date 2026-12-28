// The colour of a part of a MeterBar (its tone), one of the palette's (see
// src/styles/colors.css): the green (SuccessMeterTone), amber (CautionMeterTone), orange
// (WarningMeterTone), red (DestructiveMeterTone), the accent blue (AccentBlueMeterTone),
// near-black (PrimaryMeterTone) or light grey (PassiveMeterTone). Each carries the class
// the part is filled with, written out in full, as Tailwind only finds those, and a
// legend beside a bar can dot its figures with the same class, so the two match.
// MeterTones has one of each.
export abstract class MeterTone {
  // The class of the part's fill.
  abstract readonly fillClass: string;
}
