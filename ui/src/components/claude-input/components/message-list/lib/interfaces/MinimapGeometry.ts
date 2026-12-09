// What the minimap draws, as measure last found it: each turn's tick, by its top in the
// minimap in px; the turn you're reading (-1 for none); how far down the list is
// scrolled, from 0 to 100; whether it's at its end; the height of the invisible thumb a
// press scrolls with; and whether the minimap is too close to the text to show.
export interface MinimapGeometry {
  markers: { top: number }[];
  current: number;
  percent: number;
  atEnd: boolean;
  thumbHeight: number;
  crowded: boolean;
}
