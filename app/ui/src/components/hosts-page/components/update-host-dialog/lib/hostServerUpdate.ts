import type { InPlaceUpdateState } from './inPlaceUpdateSteps';

// Updating a host whose host server updates itself, as the host's Update asks (see
// UpdateHostDialog): the main process has the server install its latest version (see
// HostClient.update), and it then restarts.
export class HostServerUpdate {
  // Starts it on the host with the ID id, and passes on where it has got to (onState) until the
  // server restarts, or couldn't install the version. It goes on there even when nothing here
  // listens any more, as once the dialog has closed.
  static start(id: number, onState: (state: InPlaceUpdateState) => void) {
    onState({ step: 'install' });
    void window.hosts.update(id).then((result) => {
      const { version, error } = result;
      onState(version !== undefined ? { step: 'restart', version } : { step: 'failed', problem: error ?? "It didn't say which version it installed." });
    });
  }
}
