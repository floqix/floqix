import type { CSSProperties } from 'react';

// The style of the centre panel beside the sidebar (see CentrePanel): the CSS variable that
// what the panel shows is centred on (--centre-home; see centre-column, in
// src/styles/centreColumn.css), which React's CSSProperties has no field for.
export interface CentreHomeStyle extends CSSProperties {
  '--centre-home': string;
}
