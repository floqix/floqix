// The colours of a CpuGraph's line and the area under it (its tone), by whose CPU it
// shows: the whole system's in orange (SystemGraphTone), or the app's in near-black
// (AppGraphTone). Each carries the classes of its colours, written out in full, as
// Tailwind only finds those. GraphTones has one of each.
export abstract class GraphTone {
  // The class of the line's colour.
  abstract readonly lineClass: string;
  // The class of the colour of the area under the line.
  abstract readonly fillClass: string;
}
