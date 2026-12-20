import { useState } from 'react';
import { DemoReleases } from '../lib/demoReleases';
import { GoBackSimulation } from '../lib/goBackSimulation';
import { CrashOffer } from './CrashOffer';
import { DemoBar } from './DemoBar';
import { DemoUpdatesTab } from './DemoUpdatesTab';
import { GoBackDialog } from './GoBackDialog';
import { MiniChat } from './MiniChat';
import { MiniSettings } from './MiniSettings';
import { MiniWindow, type MiniPage } from './MiniWindow';

// The two moments the demo shows: a chat crashing in the version you updated to, or the
// app starting after it closed unexpectedly twice in a row.
type Moment = 'chat' | 'start';

const MOMENTS: { value: Moment; label: string; hint: string }[] = [
  {
    value: 'chat',
    label: 'A chat crashes',
    hint: "The crashed chat's panel offers to go back, as 1.4.0 is new. Try again and Reload crash again here.",
  },
  {
    value: 'start',
    label: 'It closed twice at start',
    hint: 'The app asks as it starts, having closed unexpectedly the last two times it started. Keep 1.4.0 carries on.',
  },
];

// Option D: the app offers to go back where it fails, in a version you've updated to: in
// the panel that takes a crashed chat's place (CrashOffer), and as it starts after
// closing unexpectedly twice in a row, both through the popup every option shares
// (GoBackDialog), with what went wrong. The switch over the window picks the moment.
export function CrashOfferDemo() {
  const app = GoBackSimulation.useGoBackSimulation(GoBackSimulation.UPDATED);
  const [page, setPage] = useState<MiniPage>('chat');
  const [moment, setMoment] = useState<Moment>('chat');
  const [asking, setAsking] = useState(false);
  const running = app.running();
  const before = app.before();
  const broken = running === DemoReleases.BROKEN.version;
  const { hint } = MOMENTS.find((each) => each.value === moment) ?? MOMENTS[0];

  function pickMoment(next: Moment) {
    setMoment(next);
    setPage('chat');
    setAsking(next === 'start');
    app.startOver();
  }

  function handleAsk() {
    setAsking(true);
  }

  function goBack() {
    if (before) app.goBack(before);
  }

  function startOver() {
    pickMoment(moment);
  }

  const reason = (
    <p className="text-control text-foreground">
      {moment === 'start'
        ? `Floqix ${running} closed unexpectedly the last two times it started.`
        : `A chat hit an unexpected error in ${running}, which you updated to on 6 January.`}
    </p>
  );

  return (
    <div className="flex flex-col gap-3">
      <DemoBar hint={hint} onStartOver={startOver} />
      <div role="group" aria-label="Moment" className="grid w-fit grid-cols-2 gap-0.5 rounded-lg bg-secondary p-0.5">
        {MOMENTS.map((option) => (
          <MomentButton
            key={option.value}
            label={option.label}
            pressed={moment === option.value}
            onPress={() => pickMoment(option.value)}
          />
        ))}
      </div>
      <MiniWindow
        page={page}
        onOpenPage={setPage}
        switchMessage={app.switchMessage()}
        chat={
          broken && before && moment === 'chat' ? (
            <CrashOffer running={running} before={before} onGoBack={handleAsk} />
          ) : (
            <MiniChat />
          )
        }
        settings={
          <MiniSettings>
            <DemoUpdatesTab app={app} onGoBack={handleAsk} />
          </MiniSettings>
        }
      />
      {before && (
        <GoBackDialog
          open={asking}
          onOpenChange={setAsking}
          from={running}
          to={DemoReleases.find(before)}
          reason={reason}
          keepLabel={moment === 'start' ? `Keep ${running}` : 'Cancel'}
          onGoBack={goBack}
        />
      )}
    </div>
  );
}

// One side of the switch between the moments (label), pressed while the demo shows it,
// and reporting a press through onPress. It's drawn as the Add a host popup's tabs are:
// 28px, 13px medium text, white and raised while pressed, grey otherwise.
interface MomentButtonProps {
  label: string;
  pressed: boolean;
  onPress: () => void;
}

function MomentButton({ label, pressed, onPress }: MomentButtonProps) {
  function handleClick() {
    onPress();
  }

  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={handleClick}
      className={[
        'h-7 cursor-pointer rounded-md px-3 text-control font-medium outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none',
        pressed ? 'bg-card text-foreground shadow-elevation-sm' : 'text-muted-foreground hover:text-foreground',
      ].join(' ')}
    >
      {label}
    </button>
  );
}
