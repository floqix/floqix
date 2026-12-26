import type { Tab } from '@/lib/bridge';
import type { DemoFailure, DemoKind } from '../demoScenario';
import type { DemoSession } from './DemoSession';

// The sessions on a demo's container or SSH host, and what becomes of them as it fails and is
// put right, as the app has them today: a message Claude never started on goes again by itself
// once Claude is signed in, while a session it was cut off in waits for you. Each change makes
// another list, which DemoHost keeps.
export class DemoSessionList {
  private static readonly TITLES: Record<DemoKind, string[]> = {
    container: ['Fix the login redirect', 'Add an audit log', 'Write the release notes', 'Speed up the nightly build'],
    local: ['Rename the settings page', 'Upgrade the test runner', 'Tidy up the docs', 'Remove the old API'],
    ssh: ['Train on the new data', 'Compare the two models', 'Clean up the labels', 'Plot the loss'],
  };

  // How many of them there are where nothing is wrong, as those are only there to compare with.
  private static readonly FEW = 2;

  private readonly sessions: DemoSession[];

  private constructor(sessions: DemoSession[]) {
    this.sessions = sessions;
  }

  // The sessions as failure leaves them. A rejected sign-in stops each at its next request, so
  // the last still works, on a long command that needs none until it ends. While the app can't
  // reach the host, it shows them as it last had them, at work. Without a failure, Claude works
  // in one, and there's nothing new in the other.
  static start(kind: DemoKind, failure: DemoFailure | undefined) {
    const titles = DemoSessionList.TITLES[kind];
    if (!failure) {
      return new DemoSessionList(titles.slice(0, DemoSessionList.FEW).map((title, index) => ({ id: index + 1, title, state: index === 0 ? 'working' : 'read', begun: true })));
    }
    const rejected = failure === 'sign-in' || failure === 'sign-in-fails';
    return new DemoSessionList(
      titles.map((title, index) => {
        const stopped = rejected && index < titles.length - 1;
        return { id: index + 1, title, state: stopped ? 'stopped' : 'working', begun: !stopped };
      }),
    );
  }

  // The sessions as the Hosts page takes them.
  tabs(): Tab[] {
    return this.sessions.map(({ id, title, state }) => ({
      id,
      title,
      projectId: 1,
      working: state === 'working',
      failed: state === 'stopped',
      unseen: state === 'unread',
      lastMessageAt: 1,
    }));
  }

  working() {
    return this.sessions.filter((session) => session.state === 'working');
  }

  // Those Claude was cut off in, in the middle of a turn, so nothing can go again by itself.
  cutOff() {
    return this.sessions.filter((session) => session.state === 'stopped' && session.begun);
  }

  // Once claude has ended there, which cuts off each session Claude worked in.
  interrupted() {
    return this.map((session) => (session.state === 'working' ? { ...session, state: 'stopped', begun: true } : session));
  }

  // Once Claude is signed in: each message it never started on goes again by itself.
  sentAgain() {
    return this.map((session) => (session.state === 'stopped' && !session.begun ? { ...session, state: 'working', begun: true } : session));
  }

  // Once you've had Claude go on in every session it was cut off in.
  continued() {
    return this.map((session) => (session.state === 'stopped' ? { ...session, state: 'working', begun: true } : session));
  }

  answered(id: number) {
    return this.map((session) => (session.id === id ? { ...session, state: 'unread' } : session));
  }

  private map(change: (session: DemoSession) => DemoSession) {
    return new DemoSessionList(this.sessions.map(change));
  }
}
