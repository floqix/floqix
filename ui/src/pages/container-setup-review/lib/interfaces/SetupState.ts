import type { StepStates } from './StepStates.ts';
import type { TerminalLine } from './TerminalLine.ts';

// The cases a demo can play: a container on another computer, which you start with a
// command there; one on this computer, which the app starts itself; one on another
// computer whose firewall keeps the app out; and a chat that finds Claude signed out.
export type SetupCase = 'other' | 'this' | 'silent' | 'signed-out';

// The parts a container's setup has, in order, and last, that it's ready.
export type SetupPart = 'start' | 'connect' | 'sign-in' | 'ready';

// Where a pretend setup is (see PretendSetup): what the app knows of it, and what has
// happened outside the app, in the other computer's terminal and in your browser.
export interface SetupState {
  setupCase: SetupCase;
  // Where the app reaches the container, as typed.
  address: string;
  port: string;
  part: SetupPart;
  // When each part began and ended, as performance.now() has it.
  began: Partial<Record<SetupPart, number>>;
  ended: Partial<Record<SetupPart, number>>;
  // What the app has found at the address: nothing yet, as it's still looking; the
  // computer, with nothing on the port; no answer at all; or the container.
  found: 'looking' | 'computer' | 'nothing' | 'container';
  // Whether you've copied the command, after which it's the app that waits, not you.
  copied: boolean;
  // Whether the app has waited so long that it says what to check.
  overdue: boolean;
  steps: StepStates;
  // How much of the container's image has come, from 0 to 1, on this computer.
  downloaded: number;
  // Where Claude's sign-in is: not started, waiting on your browser, waiting on the code
  // your browser shows, being checked, or done.
  signIn: 'needed' | 'browser' | 'code' | 'checking' | 'done';
  // Outside the app: the command in the other computer's terminal, what the terminal
  // shows, and whether its firewall lets the port in.
  command: 'ready' | 'running' | 'finished';
  terminal: TerminalLine[];
  portOpen: boolean;
  // Outside the app: what your browser shows.
  browser: 'closed' | 'asking' | 'code' | 'finished';
}
