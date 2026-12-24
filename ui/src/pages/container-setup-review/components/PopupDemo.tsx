import { useCallback, useEffect, useState, type ComponentType, type ReactNode } from 'react';
import { AppWindow } from '@/pages/container-setup-review/components/app-window/AppWindow';
import { Chat } from '@/pages/container-setup-review/components/chat/Chat';
import { DemoSidebar } from '@/pages/container-setup-review/components/DemoSidebar';
import { DemoStage } from '@/pages/container-setup-review/components/demo-stage/DemoStage';
import { NamePopup } from '@/pages/container-setup-review/components/NamePopup';
import { PlacePopup } from '@/pages/container-setup-review/components/PlacePopup';
import { SignInCard } from '@/pages/container-setup-review/components/SignInCard';
import { DemoConversation } from '@/pages/container-setup-review/lib/demoConversation';
import type { SetupPopupProps } from '@/pages/container-setup-review/lib/interfaces/SetupPopupProps';
import type { SetupCase } from '@/pages/container-setup-review/lib/interfaces/SetupState';
import { PretendSetup } from '@/pages/container-setup-review/lib/pretendSetup';
import { SetupWords } from '@/pages/container-setup-review/lib/setupWords';

// The demo of an option that sets a container up in a popup (Popup): the app's window with
// the popup open over it, on the option's first step. Around it is what's the same in each
// of them: where the container runs, which Back goes to and the sidebar's + starts with
// (PlacePopup); a project in it, once it's ready (NamePopup); and the project's chat,
// which, when Claude isn't signed in there, signs it in in place of an answer
// (SignInCard).
interface PopupDemoProps {
  Popup: ComponentType<SetupPopupProps>;
}

export function PopupDemo({ Popup }: PopupDemoProps) {
  const setup = PretendSetup.usePretendSetup();
  const conversation = DemoConversation.useDemoConversation();
  // Which of the popup's steps is open, if any.
  const [step, setStep] = useState<'place' | 'setup' | 'name' | undefined>('setup');
  const [project, setProject] = useState<string | undefined>(undefined);
  const state = setup.state();
  const container = state.ended.connect !== undefined || state.setupCase === 'signed-out' ? SetupWords.nameOf(state) : undefined;
  const signedIn = state.signIn === 'done';

  useEffect(() => {
    if (signedIn) conversation.signedIn();
  }, [signedIn, conversation]);

  function handlePlay(setupCase: SetupCase) {
    const signedOut = setupCase === 'signed-out';
    setup.play(setupCase);
    conversation.startOver(signedOut ? DemoConversation.PROMPT : undefined);
    setProject(signedOut ? PretendSetup.PROJECT : undefined);
    setStep(signedOut ? undefined : 'setup');
  }

  function handleAdd() {
    setStep('place');
  }

  // Closing the popup, or going back, before there's a container ends its setup.
  function handleBack() {
    setup.halt();
    setStep('place');
  }

  function handleClose() {
    if (!container) setup.halt();
    setStep(undefined);
  }

  // Kept from one drawing to the next, as an option's popup may wait before it calls it.
  const handleContinue = useCallback(() => setStep('name'), []);

  function handleCreate(name: string) {
    setProject(name);
    setStep(undefined);
  }

  let popup: ReactNode;
  if (step === 'place') popup = <PlacePopup onPick={handlePlay} onClose={handleClose} />;
  else if (step === 'setup') popup = <Popup setup={setup} onBack={handleBack} onClose={handleClose} onContinue={handleContinue} />;
  else if (step === 'name') popup = <NamePopup container={SetupWords.nameOf(state)} onCreate={handleCreate} onClose={handleClose} />;

  const { sentSignedOut } = conversation.state();

  return (
    <DemoStage setup={setup} onPlay={handlePlay}>
      <AppWindow
        sidebar={<DemoSidebar container={container} project={project} working={conversation.working()} asking={sentSignedOut && !signedIn} onAdd={handleAdd} onOpenContainer={handleContinue} />}
        popup={popup}
      >
        {project && <Chat key={`${state.setupCase}-${project}`} conversation={conversation} cardAfterMessage={sentSignedOut && <SignInCard setup={setup} />} onSend={conversation.send} />}
      </AppWindow>
    </DemoStage>
  );
}
