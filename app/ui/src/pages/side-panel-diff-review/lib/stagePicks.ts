import { useSyncExternalStore } from 'react';
import type { PanelStart, StagePick } from './interfaces/StagePick.ts';
import type { WindowSize } from './interfaces/WindowSize.ts';

// What's picked over any one of the demos: they're drawn apart, so this keeps the picks for them
// all, and every option is tried in the same window, from the same start.
export class StagePicks {
  // The windows to try, the narrowest first: the app's own at its default size, and maximized on
  // three common screens. The centre panel is as tall as such a window leaves it.
  static readonly WINDOWS: WindowSize[] = [
    { width: 800, height: 560, name: "The app's default window" },
    { width: 1280, height: 640, name: 'A 1,920px screen at 150%' },
    { width: 1536, height: 780, name: 'A 1,920px screen at 125%' },
    { width: 1920, height: 990, name: 'A 1,920px screen at 100%' },
  ];

  // The narrowest page that shows a wide window large enough to use. A narrower one starts with
  // the narrowest window.
  private static readonly WIDE_PAGE = 760;

  private static pick: StagePick = {
    start: 'preview',
    size: StagePicks.WINDOWS[window.innerWidth < StagePicks.WIDE_PAGE ? 0 : 2],
  };
  private static readonly listeners = new Set<() => void>();

  // What's picked now, for a component that draws again when it changes.
  static useStagePick() {
    return useSyncExternalStore(StagePicks.subscribe, StagePicks.current);
  }

  static pickStart(start: PanelStart) {
    StagePicks.set({ ...StagePicks.pick, start });
  }

  static pickSize(size: WindowSize) {
    StagePicks.set({ ...StagePicks.pick, size });
  }

  private static set(pick: StagePick) {
    StagePicks.pick = pick;
    for (const listener of StagePicks.listeners) listener();
  }

  private static readonly subscribe = (listener: () => void) => {
    StagePicks.listeners.add(listener);
    return () => {
      StagePicks.listeners.delete(listener);
    };
  };

  private static readonly current = () => StagePicks.pick;
}
