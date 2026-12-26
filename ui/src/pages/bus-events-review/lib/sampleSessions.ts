import type { DemoSession } from './interfaces/DemoSession';
import { SampleHosts } from './sampleHosts';

// The sessions whose events the demos show, all of them made up: one has a title too long for any
// row, one was deleted since, and one is another copy of the app's, on a host that both use.
export class SampleSessions {
  static readonly FLAKY = SampleSessions.session('3fa91c07-tab12-9b1e44', '6f0e2a4c-53d1-4b7e-9a40-2c1d7e80b6f3', SampleHosts.LOCAL.id, 'Fix the flaky test');
  static readonly DARK = SampleSessions.session('3fa91c07-tab15-02c7d8', 'b8c14d7e-0a92-4f35-8d6b-71e0c9a3f254', SampleHosts.LOCAL.id, 'Add dark mode to Settings');
  static readonly EXPORT = SampleSessions.session(
    '3fa91c07-tab9-e4410a',
    '20d7f9b3-c816-4e0a-b5f2-9e64a1d3870c',
    SampleHosts.LOCAL.id,
    'Find out why the nightly export writes some of the invoices twice',
  );
  static readonly NODE = SampleSessions.session('3fa91c07-tab21-5d90ff', 'e51a3c68-7b04-49dd-a1c7-0f82b6e4d915', SampleHosts.BUILD.id, 'Upgrade Node in the build');
  static readonly IMAGE = SampleSessions.session('3fa91c07-tab22-a83b16', '94c6e0d2-1f5b-4a78-9e33-d7a05b21c8f6', SampleHosts.BUILD.id, 'Speed up the image build');
  static readonly TRAIN = SampleSessions.session('3fa91c07-tab30-77e25c', '0b7d52fa-e968-4c13-86a4-3f1e9d0c7b28', SampleHosts.GPU.id, 'Train on the new data');
  static readonly SENSORS = SampleSessions.session('3fa91c07-tab33-c1f60b', 'd3f08b91-624e-47ac-b0d5-5a7c2e19f640', SampleHosts.LAB.id, 'Read the sensor logs');
  static readonly DELETED: DemoSession = {
    ...SampleSessions.session('3fa91c07-tab4-18ba73', '7ea94c05-d2b6-4081-93fe-c60d1b58a2e7', SampleHosts.LOCAL.id, 'Deleted session'),
    openable: false,
  };
  static readonly ELSEWHERE: DemoSession = {
    ...SampleSessions.session('b41d0e6a-tab3-6e09d2', '51c8d7a0-3b9f-4e62-a7d4-8f20e6b3c19d', SampleHosts.GPU.id, 'Another copy of Floqix'),
    openable: false,
  };

  private static readonly ALL = [
    SampleSessions.FLAKY,
    SampleSessions.DARK,
    SampleSessions.EXPORT,
    SampleSessions.NODE,
    SampleSessions.IMAGE,
    SampleSessions.TRAIN,
    SampleSessions.SENSORS,
    SampleSessions.DELETED,
    SampleSessions.ELSEWHERE,
  ];

  // The sessions that work, one after another, as you send messages in a demo.
  static readonly LIVE = [SampleSessions.FLAKY, SampleSessions.IMAGE, SampleSessions.DARK, SampleSessions.NODE];

  // The session whose claude runs as the process named process, if it's one of these.
  static byProcess(process: string | number | undefined) {
    return SampleSessions.ALL.find((session) => session.process === process);
  }

  // A session of a copy of the app, whose processes' names start with that copy's mark.
  private static session(name: string, sessionId: string, hostId: number, title: string): DemoSession {
    return { process: `floqix-${name}`, sessionId, hostId, title, openable: true };
  }
}
