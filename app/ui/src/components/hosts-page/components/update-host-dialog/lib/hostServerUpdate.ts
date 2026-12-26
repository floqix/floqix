import type { InPlaceUpdateState } from './inPlaceUpdateSteps';

// Updating a host whose host server updates itself, as the host's Update asks (see
// UpdateHostDialog): the main process has the server install its latest version (see
// hostServerUpdate.main.ts, beside this file), and it then restarts.
export class HostServerUpdate {
  // Starts it on the host with the ID id, and passes on where it has got to (onState) until the
  // server restarts, or couldn't install the version. It goes on there even when nothing here
  // listens any more, as once the dialog has closed.
  static start(id: number, onState: (state: InPlaceUpdateState) => void) {
    onState({ step: 'install' });
    void window.hosts.update(id).then((result) => {
      onState(result.error === undefined ? { step: 'restart', version: result.version } : { step: 'failed', problem: result.error });
    });
  }
}
