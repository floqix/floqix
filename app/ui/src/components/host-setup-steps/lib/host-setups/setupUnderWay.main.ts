// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the setup of a host that's under way (see HostSetup), by the name the page gave
// it. There's one at a time, as only one dialog that asks for one is open, so starting one stops
// the one before.
import type { StoppableSetup } from './StoppableSetup.main.ts';

// A frame of the page going to another document, or to another place in the same one, as
// Electron says it: the page's own frame, or one in it, such as a preview's.
type FrameNavigation = { isMainFrame: boolean; isSameDocument: boolean };

// The page that asks for a setup, as Electron's WebContents, which says each time one of
// its frames goes somewhere.
type SetupPage = {
  on(event: 'did-start-navigation', listener: (navigation: FrameNavigation) => void): unknown;
  off(event: 'did-start-navigation', listener: (navigation: FrameNavigation) => void): unknown;
};

export class SetupUnderWay {
  private static name?: string;
  // The setup under way, getting the container running on the local machine (LocalSetup) or
  // waiting for a remote host (RemoteSetup).
  private static setup?: StoppableSetup;

  // Runs setup, which page asked for under name, in place of any under way. It stops when
  // the page goes, as when it reloads, as its dialog goes with it, but not when only a
  // frame in the page does.
  static start(name: string, setup: StoppableSetup, page: SetupPage) {
    SetupUnderWay.setup?.stop();
    SetupUnderWay.name = name;
    SetupUnderWay.setup = setup;
    const stopWithPage = ({ isMainFrame, isSameDocument }: FrameNavigation) => {
      if (isMainFrame && !isSameDocument) setup.stop();
    };
    page.on('did-start-navigation', stopWithPage);
    void setup.run().finally(() => page.off('did-start-navigation', stopWithPage));
  }

  // Stops the setup named name, if it's the one under way.
  static stop(name: string) {
    if (SetupUnderWay.name === name) SetupUnderWay.setup?.stop();
  }
}
