// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the setup of a host that's under way (see HostSetup), by the name the page gave
// it. There's one at a time, as only one dialog that asks for one is open, so starting one stops
// the one before.
import type { LocalSetup } from './local-setup/localSetup.main.ts';
import type { RemoteSetup } from './remote-setup/remoteSetup.main.ts';
import type { FrameNavigation } from './interfaces/FrameNavigation.main.ts';
import type { SetupPage } from './interfaces/SetupPage.main.ts';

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
