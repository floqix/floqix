import type { DemoEvent } from './interfaces/DemoEvent';

// An event in words: its type, what changed in it, and what that means.
export class EventWords {
  private static readonly MEANINGS: Record<string, string> = {
    running: 'Claude works on a turn, or something it started works on in the background.',
    requires_action: 'Claude waits for you to allow something, or to answer its questions.',
    idle: 'Claude is done, and waits for your next message.',
    exited: 'The claude that worked in this session has exited.',
    ProcessEventLostEvent: "Something this session's claude printed couldn't be kept, such as on a full disk, so its chat never got it.",
    CommitStatusChangedEvent: 'The status of the checks on this commit changed on GitHub.',
    PullRequestStatusChangedEvent: 'The status of this pull request changed on GitHub.',
  };

  // Its type in words, from its class's name: SessionStateChangedEvent is "Session state changed".
  static type(type: string) {
    return EventWords.sentence(type.replace(/Event$/, '').replace(/(?<=[a-z])(?=[A-Z])/g, ' '));
  }

  // The same as briefly as a menu has room for: "Session state".
  static briefType(type: string) {
    return EventWords.type(type).replace(/ changed$/, '');
  }

  // What changed, when the event is that something went from one state or status to another: the
  // new one, and the one before, which the first has none of.
  static change({ details }: DemoEvent) {
    const to = details.state ?? details.status;
    if (to === undefined) return undefined;
    const from = details.previousState ?? details.previousStatus;
    return { from: from === undefined ? undefined : EventWords.sentence(String(from)), to: EventWords.sentence(String(to)) };
  }

  // What happened, in a few words: "Idle → Running", or its type when nothing changed.
  static title(event: DemoEvent) {
    const change = EventWords.change(event);
    if (!change) return EventWords.type(event.type);
    return change.from ? `${change.from} → ${change.to}` : change.to;
  }

  // The same for a screen reader, with its type: "Session state changed: Idle to Running".
  static spoken(event: DemoEvent) {
    const change = EventWords.change(event);
    if (!change) return EventWords.type(event.type);
    return `${EventWords.type(event.type)}: ${change.from ? `${change.from} to ${change.to}` : change.to}`;
  }

  // What it means, in a sentence. The app says so of a type it doesn't know.
  static meaning({ type, details }: DemoEvent) {
    if (details.state === 'exited' && details.previousState === 'running') return 'The claude that worked in this session exited in the middle of a turn.';
    return EventWords.MEANINGS[type] ?? EventWords.MEANINGS[String(details.state)] ?? "This version of the app doesn't know this type of event, so it shows it as it came.";
  }

  // Whether the app knows the event's type, and so has words of its own for it.
  static knows({ type, details }: DemoEvent) {
    return type in EventWords.MEANINGS || String(details.state) in EventWords.MEANINGS;
  }

  // Its details on one line, as they were published: "limit: 3, waiting: 1".
  static details({ details }: DemoEvent) {
    return Object.entries(details)
      .map(([name, value]) => `${name}: ${value}`)
      .join(', ');
  }

  // Words, or a name with underscores between them, as a sentence starts: "Requires action".
  private static sentence(words: string) {
    const lower = words.replaceAll('_', ' ').toLowerCase();
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  }
}
