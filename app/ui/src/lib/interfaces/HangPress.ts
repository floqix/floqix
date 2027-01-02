import type { Press } from './Press.ts';

// The last press before a hang of the page, and how long before the hang it was, in ms (see
// PageHangReport).
export interface HangPress extends Press {
  msBefore: number;
}
