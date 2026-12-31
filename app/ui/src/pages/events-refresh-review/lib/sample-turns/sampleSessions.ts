import type { SampleSession } from '../interfaces/SampleSession';

// The sessions that the demos' events are about, all of them made up.
export class SampleSessions {
  static readonly ALL: SampleSession[] = [
    {
      process: 'demo-tab1',
      sessionId: '6f1d0c52-9a3b-4e7f-8c21-5b0e94a7d316',
      messages: ['Add dark mode to Settings', 'Use the same grey for both themes', 'Now take the screenshots again'],
    },
    {
      process: 'demo-tab2',
      sessionId: 'b28e4a90-17cf-4d6a-a5e3-0c9d72f1b684',
      messages: ['Why does the checkout test fail now and then?', 'Fix it, then run it 20 times'],
    },
    {
      process: 'demo-tab3',
      sessionId: '3c75f9e1-64d8-4b02-9f1a-e7a08b2c5d49',
      messages: ['Export the report as CSV', 'Leave out the empty columns', 'Add a test for it'],
    },
    {
      process: 'demo-tab4',
      sessionId: 'd09a3b67-8e2c-4f15-b7d4-41f6c08e92a7',
      messages: ['Update Node to version 24', 'Run the tests again'],
    },
  ];
}
