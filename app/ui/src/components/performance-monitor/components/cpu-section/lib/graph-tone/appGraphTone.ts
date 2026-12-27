import { GraphTone } from './graphTone';

// The app's own CPU: its line near-black, and the area under it near-black at 10% (see
// primary and graph-app-fill in src/styles/colors.css).
export class AppGraphTone extends GraphTone {
  readonly lineClass = 'stroke-primary';
  readonly fillClass = 'fill-graph-app-fill';
}
