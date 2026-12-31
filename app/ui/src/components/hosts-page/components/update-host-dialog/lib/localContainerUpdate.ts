import type { LocalSetupState } from '@/lib/bridge';

// Updating the container on the local machine, which the app does itself, as a host's
// Update asks (see UpdateHostDialog): the main process downloads the latest image and
// recreates the container from it, keeping its volumes (see LocalContainer in
// localContainer.main.ts).
export class LocalContainerUpdate {
  // Starts it under a name of its own, and passes on what the main process says of it
  // (onSetup) until it ends, however it ends.
  static start(onSetup: (setup: LocalSetupState) => void) {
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
