import { useEffect, useState, type ReactNode } from 'react';
import { AppWindow } from '@/pages/container-setup-review/components/app-window/AppWindow';
import { Chat } from '@/pages/container-setup-review/components/chat/Chat';
import { DemoSidebar } from '@/pages/container-setup-review/components/DemoSidebar';
import { DemoStage } from '@/pages/container-setup-review/components/demo-stage/DemoStage';
import { NamePopup } from '@/pages/container-setup-review/components/NamePopup';
import { PlacePopup } from '@/pages/container-setup-review/components/PlacePopup';
import { SignInCard } from '@/pages/container-setup-review/components/SignInCard';
import { DemoConversation } from '@/pages/container-setup-review/lib/demoConversation';
import type { SetupCase } from '@/pages/container-setup-review/lib/interfaces/SetupState';
import { PretendSetup } from '@/pages/container-setup-review/lib/pretendSetup';
import { SetupWords } from '@/pages/container-setup-review/lib/setupWords';
import { SetupCard } from './components/SetupCard';

// Option D's demo: the project and its chat open at once, and the container is set up in
// the chat (SetupCard), where you can already write your first message, which waits and
// goes by itself once Claude can answer it. The sidebar's + starts another, asking where
// it runs (PlacePopup) and for its name (NamePopup) before any of the setup.
export function ChatSetupDemo() {
  const setup = PretendSetup.usePretendSetup();
  const conversation = DemoConversation.useDemoConversation();
  const [project, setProject] = useState(PretendSetup.PROJECT);
  // The popup open, if any, with the place picked once it asks for the name.
  const [popup, setPopup] = useState<{ step: 'place' } | { step: 'name'; place: 'this' | 'other' } | undefined>(undefined);
  const state = setup.state();
  const { sentSignedOut } = conversation.state();
  const signedIn = state.signIn === 'done';
  const signedOutLater = state.setupCase === 'signed-out';
  const mark = SetupWords.PARTS.map((part) => SetupWords.part(part, state).mark).find((each) => each === 'needs' || each === 'running');

  useEffect(() => {
    if (signedIn) conversation.signedIn();
  }, [signedIn, conversation]);

  function handlePlay(setupCase: SetupCase) {
    setPopup(undefined);
    setProject(PretendSetup.PROJECT);
    setup.play(setupCase);
    conversation.startOver(setupCase === 'signed-out' ? DemoConversation.PROMPT : undefined);
  }

  function handleAdd() {
    setPopup({ step: 'place' });
  }

  function handlePick(place: 'this' | 'other') {
    setPopup({ step: 'name', place });
  }

  function handleClose() {
    setPopup(undefined);
  }

  function handleCreate(name: string) {
    if (popup?.step !== 'name') return;
    handlePlay(popup.place);
    setProject(name);
  }

  // The project is there already, with its chat.
  function handleOpenContainer() {}

  let open: ReactNode;
  if (popup?.step === 'place') open = <PlacePopup onPick={handlePick} onClose={handleClose} />;
  else if (popup?.step === 'name') open = <NamePopup container={popup.place === 'this' ? 'this computer' : 'another computer'} onCreate={handleCreate} onClose={handleClose} />;

  return (
    <DemoStage setup={setup} onPlay={handlePlay}>
      <AppWindow
        sidebar={
          <DemoSidebar
            container={SetupWords.nameOf(state)}
            project={project}
            working={conversation.working() || mark === 'running'}
            asking={mark === 'needs'}
            onAdd={handleAdd}
            onOpenContainer={handleOpenContainer}
          />
        }
        popup={open}
      >
        <Chat
          key={`${state.setupCase}-${project}`}
          conversation={conversation}
          heldFor="Goes once the container is ready"
          cardOnTop={!signedOutLater && <SetupCard setup={setup} />}
          cardAfterMessage={sentSignedOut && <SignInCard setup={setup} />}
          onSend={signedOutLater ? conversation.send : conversation.hold}
        />
      </AppWindow>
    </DemoStage>
  );
}
