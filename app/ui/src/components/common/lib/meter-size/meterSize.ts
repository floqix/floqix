// How big a MeterBar is (its size): 4px tall (SmallMeterSize), 6px (MediumMeterSize), or
// 8px (LargeMeterSize), whose parts are also 2px apart and each at least 4px wide while
// there's any of it, so a small one still shows. Each carries its classes, written out in
// full, as Tailwind only finds those. MeterSizes has one of each.
export abstract class MeterSize {
  // The class of the bar's height.
  abstract readonly heightClass: string;
  // The class that keeps a part with any of it in sight, none where it may shrink away.
  abstract readonly partMinWidthClass: string;
  // The class that keeps a part clear of the parts before it, none where they touch.
  abstract readonly partGapClass: string;
}
