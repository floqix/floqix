import { useEffect, useRef } from 'react';
import { ClaudeSignInPanel } from '@/components/claude-sign-in-panel/ClaudeSignInPanel';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { Host } from '@/lib/bridge';
import { HostSignIns } from '@/services/hostSignIns';

// What the conversation ends with when Claude isn't signed in on the chat's host (host), in
// place of the error claude gives, as the user picked in a design review: a card that signs
// it in there and then, in your browser (ClaudeSignInPanel), with no terminal. Once you
// have, your message goes again by itself, and the card goes (see sendAgain in
// ClaudeInput.tsx).
//
// It doesn't go by itself in a chat that has reopened since you sent it (restored), nor
// when Claude turns out to be signed in already, as from a terminal there: then the card
// says that Claude is signed in, with a button that sends it (onSendAgain, given the
// account's email address when claude names one), and takes the focus unless something else
// has it. There's none when there's nothing to send again, as when Claude was signed out in
// the middle of a turn.
//
// Its look is that of the card with Claude's questions: the text box's own white box, its
// text 16px in from its sides and 14px from its top and bottom. It fades in over 150ms, and
// an empty 28px row ends it, so the conversation ends the same distance above the text box
// as after a reply.
interface SignInCardProps {
  host: Host;
  restored?: boolean;
  onSendAgain?: (account: string | undefined) => void;
}

export function SignInCard({ host, restored = false, onSendAgain }: SignInCardProps) {
  const signIns = HostSignIns.useHostSignIns();
  const sendAgainRef = useRef<HTMLButtonElement>(null);
  const state = signIns.stateOf(host.id);
  const signedIn = state?.step === 'signed-in';
  const title = signedIn ? `Claude is signed in on ${host.name}` : `Sign Claude in on ${host.name}`;
  const about = `Sign in on Claude's page in your browser${onSendAgain && !restored ? ', and your message goes again by itself.' : ' to go on.'}`;

  // A chat that has just reopened doesn't know yet whether Claude is signed in there.
  useEffect(() => {
    if (state === undefined) signIns.check(host.id);
  }, [host.id]);

  useEffect(() => {
    if (signedIn && document.activeElement === document.body) sendAgainRef.current?.focus();
  }, [signedIn]);

  function handleSendAgain() {
    onSendAgain?.(signedIn ? state.account : undefined);
  }

  return (
    <div className="flex flex-col gap-1.5">
      <section
        aria-label={title}
        className={`flex flex-col gap-1 rounded-2xl border bg-card px-4 py-3.5 ${restored ? '' : 'animate-in duration-150 fade-in-0 motion-reduce:animate-none'}`}
      >
        <h3 className="text-title text-foreground">{title}</h3>
        <ClaudeSignInPanel hostId={host.id} about={about} />
        {signedIn && onSendAgain && (
          <div className="mt-1.5 flex">
            <button ref={sendAgainRef} type="button" onClick={handleSendAgain} className={DIALOG_BUTTONS_SMALL.primary}>
              Send your message again
            </button>
          </div>
        )}
      </section>
      <div aria-hidden="true" className="h-7" />
    </div>
  );
}
