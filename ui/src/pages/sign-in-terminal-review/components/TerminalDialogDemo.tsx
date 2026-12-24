import { OpenTerminal } from './OpenTerminal';
import { SignInDemo } from './sign-in-demo/SignInDemo';
import { TerminalDialog } from './TerminalDialog';

export function TerminalDialogDemo() {
  return <SignInDemo SignIn={OpenTerminal} Over={TerminalDialog} />;
}
