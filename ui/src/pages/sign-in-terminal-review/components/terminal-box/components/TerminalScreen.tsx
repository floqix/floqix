import '@xterm/xterm/css/xterm.css';
import { LoginScreen } from '@/pages/sign-in-terminal-review/lib/loginScreen';
import type { MockSignIn } from '@/pages/sign-in-terminal-review/lib/mockSignIn';

// The terminal itself, in a TerminalBox: what the installer and claude print, in 12px mono,
// rows lines tall, 12px in from the box's sides, where you type or paste too (LoginScreen).
// A click anywhere in it gives it the keyboard.
interface TerminalScreenProps {
  signIn: MockSignIn;
  rows: number;
}

export function TerminalScreen({ signIn, rows }: TerminalScreenProps) {
  const holderRef = LoginScreen.useLoginScreen(signIn, rows);

  return (
    <div className="py-2 pl-3">
      <div ref={holderRef} role="group" aria-label="Terminal in the container" className="font-mono text-small-code" />
    </div>
  );
}
