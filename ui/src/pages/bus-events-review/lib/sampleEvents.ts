import type { Scenario } from './demoScenario';
import type { DemoEvent } from './interfaces/DemoEvent';
import type { DemoSession } from './interfaces/DemoSession';
import { SampleSessions } from './sampleSessions';

// A turn in a session: how many minutes ago it started, and each state it went through, with how
// many seconds into the turn.
type Turn = [session: DemoSession, minutesAgo: number, states: [seconds: number, state: string][]];

// An event that isn't a session's state: how many minutes ago it was received, its type and its
// metadata.
type Other = [minutesAgo: number, type: string, metadata: DemoEvent['metadata']];

// What an event holds before the bus has received it.
type Unsent = Pick<DemoEvent, 'type' | 'metadata'>;

// The events each scenario starts from, and those you publish in it, all of them made up, with
// their times counted back from the moment the demo starts.
export class SampleEvents {
  private static readonly SESSION_STATE = 'SessionStateChangedEvent';

  private static readonly TURNS: Turn[] = [
    [SampleSessions.DARK, 1251.3, [[0, 'running'], [41.4, 'requires_action'], [97.1, 'running'], [310.6, 'idle']]],
    [SampleSessions.IMAGE, 1215.1, [[0, 'running'], [38.7, 'idle'], [402.5, 'exited']]],
    [SampleSessions.EXPORT, 296.4, [[0, 'running'], [212.3, 'idle']]],
    [SampleSessions.EXPORT, 288.2, [[0, 'running'], [19.204, 'requires_action'], [19.216, 'running'], [95.8, 'idle']]],
    [SampleSessions.FLAKY, 270.7, [[0, 'running'], [12.1, 'requires_action'], [48.5, 'running'], [171.9, 'idle']]],
    [SampleSessions.NODE, 262.5, [[0, 'running'], [540.2, 'idle']]],
    [SampleSessions.DARK, 205.3, [[0, 'running'], [31.302, 'requires_action'], [31.311, 'running'], [44.8, 'requires_action'], [71.2, 'running'], [260.4, 'idle']]],
    [SampleSessions.IMAGE, 178.6, [[0, 'running'], [96.1, 'exited']]],
    [SampleSessions.IMAGE, 174.2, [[0, 'running'], [380.7, 'idle']]],
    [SampleSessions.FLAKY, 112.4, [[0, 'running'], [88.9, 'idle']]],
    [SampleSessions.EXPORT, 96.1, [[0, 'running'], [8.4, 'requires_action'], [26.7, 'running'], [63.2, 'idle']]],
    [SampleSessions.NODE, 48.3, [[0, 'running'], [22.403, 'requires_action'], [22.418, 'running'], [171.5, 'idle']]],
    [SampleSessions.DARK, 37.9, [[0, 'running'], [27.8, 'requires_action'], [66.1, 'running'], [143.4, 'idle']]],
    [SampleSessions.IMAGE, 31.2, [[0, 'running'], [402.9, 'idle']]],
    [SampleSessions.FLAKY, 14.4, [[0, 'running'], [9.107, 'requires_action'], [9.118, 'running'], [52.6, 'idle']]],
    [SampleSessions.EXPORT, 9.7, [[0, 'running'], [74.5, 'idle']]],
    [SampleSessions.DARK, 3.2, [[0, 'running'], [20.4, 'requires_action'], [41.9, 'running'], [84.3, 'idle']]],
  ];

  // Types the bus may have later, two of them with more metadata than fits on a line or two.
  private static readonly LATER: Other[] = [
    [44.9, 'CommitStatusChangedEvent', { repository: 'acme/api', commit: '3f2c91ae07d4', status: 'pending' }],
    [40.2, 'CommitStatusChangedEvent', { repository: 'acme/api', commit: '3f2c91ae07d4', status: 'failure', previousStatus: 'pending' }],
    [23.7, 'CommitStatusChangedEvent', { repository: 'acme/api', commit: '8d10b7c25e61', status: 'pending' }],
    [23.1, 'PullRequestStatusChangedEvent', { repository: 'acme/api', number: 214, status: 'open' }],
    [
      12.3,
      'ConcurrencyLimitReachedEvent',
      {
        project: 'acme',
        limit: 3,
        running: [SampleSessions.DARK.sessionId, SampleSessions.NODE.sessionId, SampleSessions.IMAGE.sessionId],
        waiting: [SampleSessions.EXPORT.sessionId],
      },
    ],
    [
      1.6,
      'NotificationRequestedEvent',
      {
        sessionId: SampleSessions.DARK.sessionId,
        title: 'Add dark mode to Settings',
        body: 'Claude is done. Settings has a Theme row with Light, Dark and System, and what you choose is kept when you open the app again.',
      },
    ],
    [1.1, 'PullRequestStatusChangedEvent', { repository: 'acme/api', number: 214, status: 'merged', previousStatus: 'open' }],
  ];

  // How long each event stayed on the bus, in ms, over and over: a few milliseconds, but for one
  // that took longer to handle.
  private static readonly STAYED_MS = [2, 1, 1, 4, 2, 1, 3, 1, 412, 2, 1, 1, 6];

  // Which event never left the bus, counted from the newest.
  private static readonly STUCK = 16;

  // How many times the turns happened over before there were thousands of events, and how many
  // minutes apart.
  private static readonly REPEATS = 60;
  private static readonly REPEATED_AFTER = 310;

  private static readonly STARTS: Record<Scenario, (now: number) => DemoEvent[]> = {
    usual: (now) => SampleEvents.received(now, SampleEvents.TURNS),
    stuck: (now) => SampleEvents.received(now, SampleEvents.TURNS).map((event, index, all) => (index === all.length - SampleEvents.STUCK ? { ...event, removedAt: undefined } : event)),
    later: (now) => SampleEvents.received(now, SampleEvents.TURNS, SampleEvents.LATER),
    many: (now) => SampleEvents.received(now, SampleEvents.repeatedTurns()),
    none: () => [],
  };

  // What you publish in a demo, one after another and over again: a turn in a session, with two of
  // the later types before it where the demo has those.
  private static readonly TURN: Unsent[] = [
    SampleEvents.stateChange(SampleSessions.FLAKY, 'running', 'idle'),
    SampleEvents.stateChange(SampleSessions.FLAKY, 'requires_action', 'running'),
    SampleEvents.stateChange(SampleSessions.FLAKY, 'running', 'requires_action'),
    SampleEvents.stateChange(SampleSessions.FLAKY, 'idle', 'running'),
  ];
  private static readonly TURN_AND_LATER: Unsent[] = [
    { type: 'CommitStatusChangedEvent', metadata: { repository: 'acme/api', commit: '8d10b7c25e61', status: 'success', previousStatus: 'pending' } },
    { type: 'PullRequestStatusChangedEvent', metadata: { repository: 'acme/api', number: 215, status: 'open' } },
    ...SampleEvents.TURN,
  ];

  // The events a scenario starts from, the oldest first, at the time now (a Date.now() time).
  static of(scenario: Scenario, now: number) {
    return SampleEvents.STARTS[scenario](now);
  }

  // The event you publish in a scenario after as many others as published.
  static next(scenario: Scenario, published: number) {
    const all = scenario === 'later' ? SampleEvents.TURN_AND_LATER : SampleEvents.TURN;
    return all[published % all.length];
  }

  // The events of the turns and the others, the oldest first, each with an ID that goes up from one
  // to the next.
  private static received(now: number, turns: Turn[], others: Other[] = []): DemoEvent[] {
    const at = (minutesAgo: number) => Math.round(now - minutesAgo * 60_000);
    const states = new Map<DemoSession, string>();
    const changes = turns
      .flatMap(([session, minutesAgo, itsStates]) => itsStates.map(([seconds, state]) => ({ session, state, receivedAt: Math.round(at(minutesAgo) + seconds * 1_000) })))
      .toSorted((a, b) => a.receivedAt - b.receivedAt)
      .map(({ session, state, receivedAt }) => {
        const previousState = states.get(session);
        states.set(session, state);
        return { ...SampleEvents.stateChange(session, state, previousState), receivedAt };
      });
    return [...changes, ...others.map(([minutesAgo, type, metadata]) => ({ type, metadata, receivedAt: at(minutesAgo) }))]
      .toSorted((a, b) => a.receivedAt - b.receivedAt)
      .map((event, index) => ({ ...event, id: index + 1, removedAt: event.receivedAt + SampleEvents.STAYED_MS[index % SampleEvents.STAYED_MS.length] }));
  }

  // The event of a session's state changing, with the state it was in before, if it had one.
  private static stateChange({ process, sessionId }: DemoSession, state: string, previousState?: string): Unsent {
    return { type: SampleEvents.SESSION_STATE, metadata: { process, sessionId, state, ...(previousState && { previousState }) } };
  }

  // The turns over and over, back from today.
  private static repeatedTurns() {
    return Array.from({ length: SampleEvents.REPEATS }, (_, index) =>
      SampleEvents.TURNS.map(([session, minutesAgo, states]): Turn => [session, minutesAgo + index * SampleEvents.REPEATED_AFTER, states]),
    ).flat();
  }
}
