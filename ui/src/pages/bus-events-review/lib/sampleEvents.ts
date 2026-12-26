import type { Scenario } from './demoScenario';
import type { BusItem } from './demoBus';
import type { DemoEvent } from './interfaces/DemoEvent';
import type { DemoHost } from './interfaces/DemoHost';
import type { DemoSession } from './interfaces/DemoSession';
import type { DemoStart } from './interfaces/DemoStart';
import type { Outage } from './interfaces/Outage';
import { SampleHosts } from './sampleHosts';
import { SampleSessions } from './sampleSessions';

// A turn in a session: how many minutes ago it started, and each state it went through, with how
// many seconds into the turn.
type Turn = [session: DemoSession, minutesAgo: number, states: [seconds: number, state: string][]];

// An event that isn't a session's state: its host, how many minutes ago it was, its type and its
// details.
type Other = [host: DemoHost, minutesAgo: number, type: string, details: Record<string, string | number>];

// A while in which a host was offline, from and to how many minutes ago.
type Gap = [host: DemoHost, from: number, to: number];

// An item before it has its ID.
type Unnumbered = Omit<DemoEvent, 'id'> | Omit<Outage, 'id'>;

// The events each scenario starts from, all of them made up, with their times counted back from
// the moment the demo starts.
export class SampleEvents {
  private static readonly YESTERDAY: Turn[] = [
    [SampleSessions.TRAIN, 1251.3, [[0, 'running'], [41.4, 'requires_action'], [97.1, 'running'], [1310.6, 'idle']]],
    [SampleSessions.SENSORS, 1236.8, [[0, 'running'], [64.2, 'idle'], [1503.9, 'exited']]],
    [SampleSessions.DELETED, 1215.1, [[0, 'running'], [38.7, 'idle'], [402.5, 'exited']]],
  ];

  // The app answers some of what Claude asks by itself, so a session may require action for no
  // more than a few milliseconds. One claude exited in the middle of a turn, one is still at
  // work, and one still waits for you.
  private static readonly TODAY: Turn[] = [
    [SampleSessions.EXPORT, 296.4, [[0, 'running'], [212.3, 'idle']]],
    [SampleSessions.EXPORT, 288.2, [[0, 'running'], [19.204, 'requires_action'], [19.216, 'running'], [95.8, 'idle']]],
    [SampleSessions.FLAKY, 270.7, [[0, 'running'], [12.1, 'requires_action'], [48.5, 'running'], [171.9, 'idle']]],
    [SampleSessions.NODE, 262.5, [[0, 'running'], [540.2, 'idle']]],
    [SampleSessions.ELSEWHERE, 240.9, [[0, 'running'], [122.6, 'idle']]],
    [SampleSessions.DARK, 205.3, [[0, 'running'], [31.302, 'requires_action'], [31.311, 'running'], [44.8, 'requires_action'], [71.2, 'running'], [260.4, 'idle']]],
    [SampleSessions.IMAGE, 178.6, [[0, 'running'], [96.1, 'exited']]],
    [SampleSessions.IMAGE, 174.2, [[0, 'running'], [380.7, 'idle']]],
    [SampleSessions.SENSORS, 150.8, [[0, 'running'], [47.3, 'idle']]],
    [SampleSessions.FLAKY, 112.4, [[0, 'running'], [88.9, 'idle']]],
    [SampleSessions.EXPORT, 96.1, [[0, 'running'], [8.4, 'requires_action'], [26.7, 'running'], [63.2, 'idle']]],
    [SampleSessions.TRAIN, 71.5, [[0, 'running'], [15.6, 'requires_action'], [52.3, 'running']]],
    [SampleSessions.NODE, 48.3, [[0, 'running'], [22.403, 'requires_action'], [22.418, 'running'], [171.5, 'idle']]],
    [SampleSessions.DARK, 37.9, [[0, 'running'], [27.8, 'requires_action'], [66.1, 'running'], [143.4, 'idle']]],
    [SampleSessions.IMAGE, 31.2, [[0, 'running'], [402.9, 'idle']]],
    [SampleSessions.SENSORS, 22.6, [[0, 'running'], [35.2, 'requires_action']]],
    [SampleSessions.FLAKY, 14.4, [[0, 'running'], [9.107, 'requires_action'], [9.118, 'running'], [52.6, 'idle']]],
    [SampleSessions.EXPORT, 9.7, [[0, 'running'], [74.5, 'idle']]],
    [SampleSessions.DARK, 3.2, [[0, 'running'], [20.4, 'requires_action'], [41.9, 'running'], [84.3, 'idle']]],
  ];

  // What the bus may carry later, with one type that this version of the app has never heard of,
  // as when a host has a newer host server.
  private static readonly LATER: Other[] = [
    [SampleHosts.BUILD, 44.9, 'CommitStatusChangedEvent', { repository: 'acme/api', commit: '3f2c91ae07d4', status: 'pending' }],
    [SampleHosts.BUILD, 40.2, 'CommitStatusChangedEvent', { repository: 'acme/api', commit: '3f2c91ae07d4', status: 'failure', previousStatus: 'pending' }],
    [SampleHosts.BUILD, 23.7, 'CommitStatusChangedEvent', { repository: 'acme/api', commit: '8d10b7c25e61', status: 'pending' }],
    [SampleHosts.BUILD, 23.1, 'PullRequestStatusChangedEvent', { repository: 'acme/api', number: 214, status: 'open' }],
    [SampleHosts.BUILD, 18.4, 'CommitStatusChangedEvent', { repository: 'acme/api', commit: '8d10b7c25e61', status: 'success', previousStatus: 'pending' }],
    [SampleHosts.LAB, 12.3, 'ConcurrencyLimitReachedEvent', { project: 'sensors', limit: 3, waiting: 1 }],
    [SampleHosts.BUILD, 1.1, 'PullRequestStatusChangedEvent', { repository: 'acme/api', number: 214, status: 'merged', previousStatus: 'open' }],
  ];

  // How many times the day's turns happened over before the app had more events than it keeps, and
  // how many minutes apart.
  private static readonly REPEATS = 20;
  private static readonly REPEATED_AFTER = 310;

  private static readonly STARTS: Record<Scenario, (now: number) => DemoStart> = {
    usual: (now) => SampleEvents.start(now, { turns: [...SampleEvents.YESTERDAY, ...SampleEvents.TODAY] }),
    later: (now) => SampleEvents.start(now, { turns: [...SampleEvents.YESTERDAY, ...SampleEvents.TODAY], others: SampleEvents.LATER }),
    problems: (now) =>
      SampleEvents.start(now, {
        hosts: [SampleHosts.LOCAL, SampleHosts.BUILD, { ...SampleHosts.GPU, offlineSince: now - 25 * 60_000 }, { ...SampleHosts.LAB, version: '1.7.3', update: '1.8.0' }],
        turns: [...SampleEvents.YESTERDAY, ...SampleEvents.TODAY],
        others: [[SampleHosts.BUILD, 46.6, 'ProcessEventLostEvent', { process: SampleSessions.NODE.process }]],
        gaps: [[SampleHosts.BUILD, 131.4, 119.2]],
      }),
    local: (now) => SampleEvents.start(now, { hosts: [SampleHosts.LOCAL], turns: [...SampleEvents.YESTERDAY, ...SampleEvents.TODAY] }),
    many: (now) => SampleEvents.start(now, { turns: SampleEvents.repeatedTurns(), published: 3_214, openedAgo: 8_730 }),
    none: (now) => SampleEvents.start(now, { turns: [], openedAgo: 1 }),
  };

  // What a scenario starts from, at the time now (a Date.now() time).
  static of(scenario: Scenario, now: number) {
    return SampleEvents.STARTS[scenario](now);
  }

  // A start with the hosts, whose events are those of the turns and the others, and with the gaps
  // in them, which the app has kept since it opened (openedAgo, in minutes), the latest it has
  // room for of all that were published. Nothing comes from a host that has yet to be updated.
  private static start(
    now: number,
    {
      hosts = SampleHosts.ALL,
      turns,
      others = [],
      gaps = [],
      published,
      openedAgo = 1_264,
    }: { hosts?: DemoHost[]; turns: Turn[]; others?: Other[]; gaps?: Gap[]; published?: number; openedAgo?: number },
  ): DemoStart {
    const at = (minutesAgo: number) => Math.round(now - minutesAgo * 60_000);
    const sending = new Set(hosts.filter((host) => !host.update).map((host) => host.id));
    const events = SampleEvents.withPreviousStates([
      ...turns.flatMap(([session, minutesAgo, states]) =>
        states.map(([seconds, state]) => ({
          is: 'event' as const,
          hostId: session.hostId,
          type: 'SessionStateChangedEvent',
          occurredAt: Math.round(at(minutesAgo) + seconds * 1_000),
          details: { process: session.process, sessionId: session.sessionId, state },
        })),
      ),
      ...others.map(([host, minutesAgo, type, details]) => ({ is: 'event' as const, hostId: host.id, type, occurredAt: at(minutesAgo), details })),
    ]).filter((event) => sending.has(event.hostId));
    const outages = gaps.map(([host, from, to]) => ({ is: 'outage' as const, hostId: host.id, from: at(from), to: at(to) }));
    const items = SampleEvents.numbered([...events, ...outages]);
    return { hosts, items: items.slice(-1_000), since: at(openedAgo), published: published ?? events.length };
  }

  // The events in the order they happened, each change of a session's state with the state before
  // it, and without those that change nothing, which a host server doesn't publish.
  private static withPreviousStates(events: Omit<DemoEvent, 'id'>[]) {
    const states = new Map<string | number, string | number>();
    return events
      .toSorted((a, b) => a.occurredAt - b.occurredAt)
      .flatMap((event) => {
        const { process, state } = event.details;
        if (state === undefined) return [event];
        const previousState = states.get(process);
        states.set(process, state);
        if (previousState === state) return [];
        return [previousState === undefined ? event : { ...event, details: { ...event.details, previousState } }];
      });
  }

  // The items, the oldest first, each with an ID that goes up from one to the next.
  private static numbered(items: Unnumbered[]): BusItem[] {
    return items
      .toSorted((a, b) => SampleEvents.endOf(a) - SampleEvents.endOf(b))
      .map((item, index) => ({ ...item, id: index + 1 }));
  }

  // When an item takes its place among the others: an event when it happened, and an outage as the
  // host was back.
  private static endOf(item: Unnumbered) {
    return item.is === 'outage' ? item.to : item.occurredAt;
  }

  // The day's turns over and over, back from today.
  private static repeatedTurns() {
    return Array.from({ length: SampleEvents.REPEATS }, (_, index) =>
      SampleEvents.TODAY.map(([session, minutesAgo, states]): Turn => [session, minutesAgo + index * SampleEvents.REPEATED_AFTER, states]),
    ).flat();
  }
}
