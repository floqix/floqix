import { useState, type ReactNode } from 'react';
import type { SetupStepState } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/hostSetupSteps';
import { AddressFields } from '@/pages/container-setup-review/components/AddressFields';
import { CommandBox } from '@/pages/container-setup-review/components/command-box/CommandBox';
import { LookingLine } from '@/pages/container-setup-review/components/LookingLine';
import { OwnSteps } from '@/pages/container-setup-review/components/OwnSteps';
import { SignInPanel } from '@/pages/container-setup-review/components/SignInPanel';
import type { PretendSetup } from '@/pages/container-setup-review/lib/pretendSetup';
import { SetupWords } from '@/pages/container-setup-review/lib/setupWords';
import { ChapterSection } from './components/ChapterSection';

type Part = (typeof SetupWords.PARTS)[number];

// A container's setup, told in three chapters as Add a host tells its own: starting the
// container, connecting to it, and signing Claude in. The one under way is open; one that
// has finished folds to a line of what it achieved; one still to come says what's in it.
// Each opens by itself as the one before it finishes, with nothing to press in between.
// You can open or fold any of them, which stays as you left it until it moves on.
//
// The first holds what starts the container: on another computer, where the app reaches
// it, the command to run there, and that the app is already looking for it; on this one,
// the steps the app does by itself.
interface SetupChaptersProps {
  setup: PretendSetup;
}

export function SetupChapters({ setup }: SetupChaptersProps) {
  // Each chapter opened or folded by hand, and in which of its states.
  const [toggled, setToggled] = useState<Partial<Record<Part, { mark: SetupStepState; open: boolean }>>>({});
  const state = setup.state();

  function isOpen(part: Part) {
    const choice = toggled[part];
    return choice?.mark === SetupWords.part(part, state).mark ? choice.open : state.part === part;
  }

  function handleToggle(part: Part) {
    setToggled({ ...toggled, [part]: { mark: SetupWords.part(part, state).mark, open: !isOpen(part) } });
  }

  const contents: Record<Part, ReactNode> = {
    start:
      state.setupCase === 'this' ? (
        <OwnSteps state={state} steps={SetupWords.START_STEPS} label="Starting the container" />
      ) : (
        <div className="flex flex-col gap-3">
          <AddressFields setup={setup} />
          <div className="flex flex-col gap-1.5">
            <p className="text-control font-semibold text-foreground">Run this in a terminal there</p>
            <CommandBox setup={setup} />
          </div>
          {state.part === 'start' && <LookingLine state={state} />}
        </div>
      ),
    connect: <OwnSteps state={state} steps={SetupWords.CONNECT_STEPS} label="Connecting" />,
    'sign-in': <SignInPanel setup={setup} waiting={state.part !== 'sign-in'} focusOnArrival={state.part === 'sign-in'} />,
  };

  return (
    <div className="flex flex-col gap-0.5">
      {SetupWords.PARTS.map((part) => (
        <ChapterSection key={part} {...SetupWords.part(part, state)} began={state.began[part]} ended={state.ended[part]} open={isOpen(part)} onToggle={() => handleToggle(part)}>
          {contents[part]}
        </ChapterSection>
      ))}
    </div>
  );
}
