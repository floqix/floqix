// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the runs of hosts' setups (SetupRun) that the page asks for, each by the name that
// the page gave it. There's one under way at a time, as only one dialog that asks for one is
// open, so starting one ends the one before.
import { SetupRun } from '../../../lib/setup-run/setupRun.main.ts';

// A frame of the page going to another document, or to another place in the same one, as
// Electron says it: the page's own frame, or one in it, such as a preview's.
type FrameNavigation = { isMainFrame: boolean; isSameDocument: boolean };

// The page that asks for a setup, as Electron's WebContents, which says each time one of
// its frames goes somewhere.
type SetupPage = {
  on(event: 'did-start-navigation', listener: (navigation: FrameNavigation) => void): unknown;
  off(event: 'did-start-navigation', listener: (navigation: FrameNavigation) => void): unknown;
};

export class SetupRuns {
  // The name of the run started last, and what ends it.
  private static name?: string;
  private static ending?: AbortController;

  // Starts a run that page asked for under name, in place of any under way: setUp sets the host
  // up in it, and tell hears where that has got to. It ends when the page goes, as when it
  // reloads, as its dialog goes with it, but not when only a frame in the page does.
  static start<State>(name: string, page: SetupPage, tell: (state: State) => void, setUp: (run: SetupRun<State>) => Promise<void>) {
    SetupRuns.ending?.abort();
    const ending = new AbortController();
    SetupRuns.name = name;
    SetupRuns.ending = ending;
    const endWithPage = ({ isMainFrame, isSameDocument }: FrameNavigation) => {
      if (isMainFrame && !isSameDocument) ending.abort();
    };
    page.on('did-start-navigation', endWithPage);
    void setUp(new SetupRun(tell, ending.signal)).finally(() => page.off('did-start-navigation', endWithPage));
  }

  // Stops the run named name, if it's the one started last.
  static stop(name: string) {
    if (SetupRuns.name === name) SetupRuns.ending?.abort();
  }
}
