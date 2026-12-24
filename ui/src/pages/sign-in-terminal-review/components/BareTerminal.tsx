import type { SignInProps } from '@/pages/sign-in-terminal-review/lib/interfaces/SignInProps';
import { TerminalBox } from './terminal-box/TerminalBox';

// Option A, in the place of today's sign-in buttons: the terminal alone, whose own words
// say what to do.
export function BareTerminal({ signIn }: SignInProps) {
  return <TerminalBox signIn={signIn} rows={9} alone />;
}
