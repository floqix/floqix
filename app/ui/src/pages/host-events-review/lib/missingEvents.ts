import type { DemoHost } from './demo-host/demoHost';

// What the list of a host's events says when the app couldn't reach the host for them: that some may
// be missing, or where the app hasn't read any since it started, that there are none to show. Once
// the host is back, it says so until you press Refresh, as the list never changes by itself.
export class MissingEvents {
  readonly label: string;
  readonly detail: string;

  private constructor(label: string, detail: string) {
    this.label = label;
    this.detail = detail;
  }

  // What it says of host.
  static of(host: DemoHost) {
    const name = host.nameInSentence();
    const back = host.isOffline() ? undefined : `${name} is back online.`;
    return host.lastReadAt() === undefined
      ? new MissingEvents('No events to show', back ? `${back} Press Refresh to see its events.` : `${name} has been offline since Floqix started. Press Refresh to try again.`)
      : new MissingEvents(
          'Some events may be missing',
          back ? `${back} Press Refresh to see the rest.` : `Couldn't reach ${name}. These are the ones it had when Floqix last reached it. Press Refresh to try again.`,
        );
  }
}
