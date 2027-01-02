import type { ComponentType } from 'react';
import type { SceneProps } from './SceneProps.ts';

// What's on screen for one part of a demo: what Floqix's window shows (AppView), while it's open, and
// the window over it or in its place (OtherWindow), such as the installer's. Without either, the
// desktop is empty.
export interface DemoScene {
  AppView?: ComponentType<SceneProps>;
  OtherWindow?: ComponentType<SceneProps>;
  // What goes on, which the demo says under the desktop.
  says: string;
  // How many seconds it lasts. A scene without this stays until you do something.
  lasts?: number;
}
