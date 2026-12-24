// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the container's setup that Add a container has under way (see ContainerSetup),
// by the name the page gave it. There's one at a time, as one dialog asks for them, so
// starting one stops the one before.
import type { LocalSetup } from './local-setup/localSetup.main.ts';
import type { RemoteSetup } from './remote-setup/remoteSetup.main.ts';

// A frame of the page going to another document, or to another place in the same one, as
// Electron says it: the page's own frame, or one in it, such as a preview's.
type FrameNavigation = { isMainFrame: boolean; isSameDocument: boolean };

// The page that asks for a setup, as Electron's WebContents, which says each time one of
// its frames goes somewhere.
type SetupPage = Record<'on' | 'off', (event: 'did-start-navigation', listener: (navigation: FrameNavigation) => void) => unknown>;

export class SetupUnderWay {
  private static name: string | undefined;
  private static setup: LocalSetup | RemoteSetup | undefined;

  // Runs setup, which page asked for under name, in place of any under way. It stops when
  // the page goes, as when it reloads, as its dialog goes with it, but not when only a
  // frame in the page does.
  static start(name: string, setup: LocalSetup | RemoteSetup, page: SetupPage) {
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
