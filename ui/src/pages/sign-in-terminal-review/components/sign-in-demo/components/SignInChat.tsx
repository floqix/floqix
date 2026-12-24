import { useState, type ComponentType } from 'react';
import { Plus } from '@mynaui/icons-react';
import { ReplyMarkdown } from '@/components/claude-input/components/message-list/components/reply-markdown/ReplyMarkdown';
import { SignedInLine } from '@/components/claude-input/components/message-list/components/SignedInLine';
import { ThinkingRow } from '@/components/claude-input/components/message-list/components/thinking-row/ThinkingRow';
import { UserMessage } from '@/components/claude-input/components/message-list/components/user-message/UserMessage';
import { SendButton } from '@/components/claude-input/components/text-box/components/SendButton';
import type { SignInProps } from '@/pages/sign-in-terminal-review/lib/interfaces/SignInProps';
import { MockSignIn } from '@/pages/sign-in-terminal-review/lib/mockSignIn';

const REPLY = 'There is no build. The site is plain HTML, CSS and JavaScript, and `python3 -m http.server` shows it as it is.';

// Where the chat has got to: signing in, as it found Claude signed out; Claude at work on
// your message, which went again by itself; or its answer.
export type ChatStage = 'sign-in' | 'working' | 'answered';

// A chat in the container that found Claude signed out there, as the app draws it: your
// message, and the card that signs Claude in (SignInCard), with the option's part (SignIn)
// in the place of today's buttons. Once Claude is signed in, the card gives way to a line
// that says so, and the answer comes. The text box under it only looks as the app's does.
interface SignInChatProps {
  signIn: MockSignIn;
  stage: ChatStage;
  SignIn: ComponentType<SignInProps>;
}

export function SignInChat({ signIn, stage, SignIn }: SignInChatProps) {
  const [sentAt] = useState(() => Date.now());

  function handleNothing() {}

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-10 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <div className="mx-auto flex max-w-3xl flex-col gap-2.5 pb-4">
          <UserMessage text="How does the site build?" at={sentAt} restored />
          {stage === 'sign-in' ? (
            <section aria-label="Sign Claude in on localhost" className="flex flex-col gap-2 rounded-2xl border bg-card px-4 py-3.5">
              <h4 className="text-title text-foreground">Sign Claude in on localhost</h4>
              <SignIn signIn={signIn} after="Your message then goes again by itself." />
            </section>
          ) : (
            <SignedInLine account={MockSignIn.EMAIL} />
          )}
          {stage === 'working' && <ThinkingRow startedAt={Date.now()} />}
          {stage === 'answered' && <ReplyMarkdown text={REPLY} cwd={undefined} />}
        </div>
      </div>
      <div inert className="mx-auto w-full max-w-3xl px-4 pb-3">
        <div className="rounded-2xl border bg-card">
          <p className="mx-3 mt-3 px-4 py-2 text-prompt text-muted-foreground">Message Claude</p>
          <div className="flex items-center justify-between px-3 pb-3">
            <Plus size={14} aria-hidden="true" className="mx-1 text-chat-muted" />
            <SendButton disabled onStop={handleNothing} />
          </div>
        </div>
      </div>
    </>
  );
}
