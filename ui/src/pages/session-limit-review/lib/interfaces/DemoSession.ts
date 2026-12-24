import type { DemoTurn } from './DemoTurn.ts';

// One of a demo's sessions: its title, the first message you'd send in it (prompt), what
// Claude answers (reply) after working on it for worksMs, and, for the one that stops to
// ask you first, the command it asks to run (command). Then what it's doing, whether it
// has an answer you haven't opened (unread), what's in its text box (draft), and what was
// said in it (turns), the latest last.
export interface DemoSession {
  id: number;
  title: string;
  prompt: string;
  reply: string;
  worksMs: number;
  command?: string;
  doing: 'nothing' | 'waiting' | 'working' | 'asking';
  unread: boolean;
  draft: string;
  turns: DemoTurn[];
}
