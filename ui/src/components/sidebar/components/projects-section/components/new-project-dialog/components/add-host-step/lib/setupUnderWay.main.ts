// Runs in the main process (see the top of main.ts): the container's setup that Add a
// container has under way (see ContainerSetup), by the name the page gave it. There's one
// at a time, as one dialog asks for them, so starting one stops the one before.
import type { WebContents } from 'electron';
import type { LocalSetup } from './local-setup/localSetup.main.ts';
import type { RemoteSetup } from './remote-setup/remoteSetup.main.ts';

export class SetupUnderWay {
  private static name: string | undefined;
  private static setup: LocalSetup | RemoteSetup | undefined;

  // Runs setup, which page asked for under name, in place of any under way. It stops when
  // the page goes, as when it reloads, as its dialog goes with it.
  static start(name: string, setup: LocalSetup | RemoteSetup, page: WebContents) {
    SetupUnderWay.setup?.stop();
    SetupUnderWay.name = name;
    SetupUnderWay.setup = setup;
    page.once('did-start-navigation', () => setup.stop());
    void setup.run();
  }

  // Stops the setup named name, if it's the one under way.
  static stop(name: string) {
    if (SetupUnderWay.name === name) SetupUnderWay.setup?.stop();
  }
}
