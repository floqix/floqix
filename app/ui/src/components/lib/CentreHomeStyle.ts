import type { CSSProperties } from 'react';

// The style that CentrePanel gives the panel beside the sidebar: any of an element's, with
// the CSS variable --centre-home, the middle of the panel with the sidebar at its default
// width and no side panel open, which centre-column keeps what the panel shows centred on
// (see src/styles/centreColumn.css).
export interface CentreHomeStyle extends CSSProperties {
  '--centre-home': string;
}
