import { GraphTone } from './graphTone';

// The whole system's CPU: its line the orange at 80%, and the area under it the orange
// at 15% (see graph-system and graph-system-fill in src/styles/colors.css).
export class SystemGraphTone extends GraphTone {
  readonly lineClass = 'stroke-graph-system';
  readonly fillClass = 'fill-graph-system-fill';
}
