import type { DemoEvent } from './interfaces/DemoEvent';
import { SampleSessions } from './sampleSessions';

// What an event is about, its subject, as the CloudEvents specification calls it: a session, or a
// pull request or a commit.
export class EventSubject {
  // The session it's about, if it's one that the app knows of.
  static session({ details }: DemoEvent) {
    return SampleSessions.byProcess(details.process);
  }

  // Its name: a session's title, "acme/api #214" or "acme/api 3f2c91a", or nothing for an event
  // whose type the app doesn't know.
  static nameOf(event: DemoEvent) {
    const { repository, number, commit } = event.details;
    if (number !== undefined) return `${repository} #${number}`;
    if (commit !== undefined) return `${repository} ${String(commit).slice(0, 7)}`;
    return EventSubject.session(event)?.title;
  }
}
