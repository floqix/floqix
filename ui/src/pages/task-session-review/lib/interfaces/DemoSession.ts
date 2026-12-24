import type { Tab } from '../../../../lib/interfaces/Tab.ts';

// A session in a demo: what the app keeps of one (Tab), always with the time of your last
// message in it, and what its chat shows: that message (message), what Claude is doing
// while it works (step), such as "Editing parser.ts", the command it asks to run while it
// waits on you to allow it (command), and its answer, or the error that stopped it, once
// it has one (reply).
export interface DemoSession extends Tab {
  lastMessageAt: number;
  message: string;
  step?: string;
  command?: string;
  reply?: string;
}
