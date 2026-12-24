import { CheckCircle } from '@mynaui/icons-react';
import type { PretendSetup } from '@/pages/container-setup-review/lib/pretendSetup';
import { SetupWords } from '@/pages/container-setup-review/lib/setupWords';
import { SignInPanel } from './SignInPanel';

// What a chat shows in place of today's error when Claude isn't signed in in its
// container: a card, drawn as Claude's own questions are (see QuestionCard), that signs it
// in there and then (SignInPanel), and says that your message goes again by itself. Once
// Claude is signed in, a line takes the card's place, and the answer comes under it.
interface SignInCardProps {
  setup: PretendSetup;
}

export function SignInCard({ setup }: SignInCardProps) {
  const state = setup.state();

  if (state.signIn === 'done') {
    return (
      <p role="status" className="flex items-center gap-2 text-small-relaxed text-chat-muted">
        <CheckCircle size={14} aria-hidden="true" className="shrink-0 animate-in text-success duration-200 fade-in-0 zoom-in-60 motion-reduce:animate-none" />
        {SetupWords.signedIn()}
      </p>
    );
  }

  return (
    <section aria-label="Sign Claude in" className="flex animate-in flex-col gap-1 rounded-2xl border bg-card px-4 py-3.5 duration-150 fade-in-0 motion-reduce:animate-none">
      <h4 className="text-title text-foreground">Sign Claude in on {SetupWords.nameOf(state)}</h4>
      <SignInPanel setup={setup} about="It isn't signed in there. Sign in on Claude's own page in your browser, and your message goes again by itself." />
    </section>
  );
}
