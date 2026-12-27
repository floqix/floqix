import type { FrameNavigation } from './FrameNavigation.main.ts';

// The page that asks for a setup, as Electron's WebContents, which says each time one of its
// frames goes somewhere (see SetupUnderWay): on adds a listener for that, and off removes it.
export interface SetupPage {
  on(event: 'did-start-navigation', listener: (navigation: FrameNavigation) => void): unknown;
  off(event: 'did-start-navigation', listener: (navigation: FrameNavigation) => void): unknown;
}
