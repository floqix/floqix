import type { MockSignIn } from '../mockSignIn.ts';

// What each option's part of a demo gets: the mock sign-in it shows, and in a chat, what
// happens once Claude is signed in, for its words to say (after).
export interface SignInProps {
  signIn: MockSignIn;
  after?: string;
}
