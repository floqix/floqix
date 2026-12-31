import type { LocalSetupState } from '@/lib/bridge';

// The app's container on the local machine, as its Update has it updated (see
// UpdateHostDialog), which the app does itself: the main process downloads the latest image and
// recreates the container from it, keeping its volumes (see LocalContainer in
// localContainer.main.ts).
export class LocalContainer {
  // Updates it, under a name of the update's own, and passes on what the main process says of
  // that (onSetup) until it ends, however it ends.
  static update(onSetup: (setup: LocalSetupState) => void) {
    const name = crypto.randomUUID();
    onSetup({ step: 'docker' });
    const unsubscribe = window.hosts.onLocalSetup((setupName, state) => {
      if (setupName !== name) return;
      onSetup(state);
      if (state.step === 'connected' || state.step === 'failed') unsubscribe();
    });
    void window.hosts.startLocalUpdate(name);
  }
}
