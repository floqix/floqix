import { useEffect, useRef, useState, type ComponentType } from 'react';
import type { SignInProps } from '@/pages/sign-in-terminal-review/lib/interfaces/SignInProps';
import { MockSignIn } from '@/pages/sign-in-terminal-review/lib/mockSignIn';
import { AddContainerDialog } from './components/AddContainerDialog';
import { AppWindow } from './components/AppWindow';
import { BrowserWindow } from './components/BrowserWindow';
import { DemoSidebar } from './components/DemoSidebar';
import { PlacePicker, type DemoPlace } from './components/PlacePicker';
import { SignInChat, type ChatStage } from './components/SignInChat';

// How long after Claude is signed in the chat goes on, and then has its answer.
const GOES_ON_MS = 1200;
const ANSWERS_MS = 3800;

// The demo of an option: a small copy of the app's window that signs Claude in in the
// container, in Add a container or in a chat, with the option's part in the place of
// today's sign-in buttons (SignIn), and what it opens over the window, if anything (Over).
// Claude's page opens over it all in a mock of your browser. It starts once it's first
// seen, so nothing has passed by before you get to it.
interface SignInDemoProps {
  SignIn: ComponentType<SignInProps>;
  Over?: ComponentType<SignInProps>;
}

export function SignInDemo({ SignIn, Over }: SignInDemoProps) {
  const signIn = MockSignIn.useMockSignIn(true);
  const stageRef = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<DemoPlace>('add');
  const [dialogOpen, setDialogOpen] = useState(true);
  const [chatStage, setChatStage] = useState<ChatStage>('sign-in');
  const { step, browser, windowOpen } = signIn.view();
  const signedIn = step === 'signed-in';
  const inChat = place === 'chat';

  useEffect(() => {
    if (!stageRef.current) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) signIn.begin();
      },
      { threshold: 0.35 },
    );
    observer.observe(stageRef.current);
    return () => observer.disconnect();
  }, [signIn]);

  useEffect(() => {
    setChatStage('sign-in');
    if (!signedIn) return undefined;
    const timers = [window.setTimeout(() => setChatStage('working'), GOES_ON_MS), window.setTimeout(() => setChatStage('answered'), ANSWERS_MS)];
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [signedIn]);

  // A chat's container has Claude Code already, as Claude was signed in there before.
  function handlePlay(next: DemoPlace) {
    setPlace(next);
    setDialogOpen(true);
    signIn.startOver(next === 'add');
  }

  function handleClose() {
    setDialogOpen(false);
  }

  return (
    <div ref={stageRef} className="@container flex flex-col gap-3">
      <PlacePicker value={place} onPlay={handlePlay} />
      <AppWindow
        sidebar={<DemoSidebar inContainer={inChat} signedOut={chatStage === 'sign-in'} working={chatStage === 'working'} />}
        layers={[
          !inChat && dialogOpen && <AddContainerDialog signIn={signIn} SignIn={SignIn} onClose={handleClose} />,
          windowOpen && Over && <Over signIn={signIn} />,
          browser !== 'closed' && <BrowserWindow signIn={signIn} />,
        ]}
      >
        {inChat && <SignInChat signIn={signIn} stage={chatStage} SignIn={SignIn} />}
      </AppWindow>
    </div>
  );
}
