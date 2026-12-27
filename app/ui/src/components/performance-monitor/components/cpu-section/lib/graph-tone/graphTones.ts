import { AppGraphTone } from './appGraphTone';
import type { GraphTone } from './graphTone';
import { SystemGraphTone } from './systemGraphTone';

// One of each GraphTone, for the CPU section to name whose CPU each of its graphs shows,
// as in <CpuGraph tone={GraphTones.SYSTEM}>.
export class GraphTones {
  static readonly SYSTEM: GraphTone = new SystemGraphTone();
  static readonly APP: GraphTone = new AppGraphTone();
}
