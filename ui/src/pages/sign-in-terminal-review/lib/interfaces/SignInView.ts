import type { AccountKind, SignInStep } from '../mockSignIn.ts';

// What a demo shows of its mock sign-in (see MockSignIn).
export interface SignInView {
  step: SignInStep;
  // Which account claude signs in with, which is which command runs.
  account: AccountKind;
  // Why claude ended without signing in, once it has (see the step ended).
  ending?: 'rejected' | 'stopped';
  // What the mock browser shows over the demo: Claude's page asking you to agree, the code
  // it gives you once you have, or nothing, while you're in Floqix.
  browser: 'closed' | 'asking' | 'code';
  // Whether the terminal's own window is open, in the option that has one.
  windowOpen: boolean;
}
