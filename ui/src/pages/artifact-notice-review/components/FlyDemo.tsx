import { useLayoutEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { GitCommit, GitPullRequest } from '@mynaui/icons-react';
import { ChatArtifacts } from '@/components/claude-input/lib/chatArtifacts';
import type { ReportedArtifact } from '@/lib/bridge';
import { ArrivalFlights } from '../lib/arrivalFlights';
import { ArtifactWords } from '../lib/artifactWords';
import { DemoChat } from '../lib/demoChat';
import { ButtonCount } from './ButtonCount';
import { StoryControls } from './StoryControls';
import { DemoWindow } from './demo-window/DemoWindow';

// Option F: each commit and pull request shows for a moment at the end of the
// conversation, then flies into the side panel's button, which counts it as it lands,
// as option A's does.
export function FlyDemo() {
  const chat = DemoChat.useDemoChat();
  const still = useReducedMotion() ?? false;
  const flights = ArrivalFlights.useArrivalFlights(chat, still);
  const landed = Math.max(0, chat.unseen() - flights.inAir().length);

  return (
    <div className="flex flex-col gap-3">
      <StoryControls chat={chat} hint="Watch the end of the conversation as Claude commits, then the side panel's button. Click it." />
      <DemoWindow
        chat={chat}
        onButton={<ButtonCount count={landed} />}
        overPanel={flights.inAir().map((artifact) => (
          <FlyingChip key={ChatArtifacts.keyOf(artifact)} artifact={artifact} />
        ))}
      />
    </div>
  );
}

// A commit or pull request on its way to the side panel's button (artifact): a small
// chip with its icon and the name it goes by, "3f2a9c1" in mono or "#57", which fades
// in just over the text box in the middle of the chat, rises 6px, rests, then arcs up
// and to the right into the button, shrinking and fading as it lands, over
// ArrivalFlights.FLIGHT_MS. It moves by transform and opacity alone, in the layer over
// the centre panel it's drawn in.
//
// Its look: a white 24px pill with the hairline and the popup shadow, 10px in at the
// sides, its icon 11px, the pull request's in GitHub's green, and its name in 11px
// near-black.
interface FlyingChipProps {
  artifact: ReportedArtifact;
}

function FlyingChip({ artifact }: FlyingChipProps) {
  const chip = useRef<HTMLSpanElement>(null);
  const pullRequest = artifact.kind === 'pull_request';
  const Icon = pullRequest ? GitPullRequest : GitCommit;

  useLayoutEffect(() => {
    const element = chip.current;
    const layer = element?.parentElement;
    if (!element || !layer) return;
    const width = element.offsetWidth;
    const height = element.offsetHeight;
    // From the middle of the chat, 150px up from its foot, over the text box, to the
    // middle of the button, 8px in from the top right corner and 28px across.
    const startX = layer.clientWidth / 2 - width / 2;
    const startY = layer.clientHeight - 150;
    const endX = layer.clientWidth - 22 - width / 2;
    const endY = 22 - height / 2;
    const arcX = startX + (endX - startX) * 0.45;
    const arcY = startY + (endY - startY) * 0.8;
    const flight = element.animate(
      [
        { transform: `translate(${startX}px, ${startY}px) scale(0.9)`, opacity: 0 },
        { transform: `translate(${startX}px, ${startY - 6}px) scale(1)`, opacity: 1, offset: 0.15 },
        { transform: `translate(${startX}px, ${startY - 6}px) scale(1)`, opacity: 1, offset: 0.4 },
        { transform: `translate(${arcX}px, ${arcY}px) scale(0.75)`, opacity: 1, offset: 0.75 },
        { transform: `translate(${endX}px, ${endY}px) scale(0.35)`, opacity: 0 },
      ],
      { duration: ArrivalFlights.FLIGHT_MS, easing: 'cubic-bezier(0.45, 0, 0.55, 1)', fill: 'forwards' },
    );
    return () => flight.cancel();
  }, []);

  return (
    <span
      ref={chip}
      aria-hidden="true"
      className="absolute top-0 left-0 flex h-6 items-center gap-1.5 rounded-full border border-border bg-card px-2.5 text-caption text-foreground opacity-0 shadow-popover"
    >
      <Icon size={11} stroke={2} className={`shrink-0 ${pullRequest ? 'text-success' : 'text-muted-foreground'}`} />
      <span className={`whitespace-nowrap ${pullRequest ? 'tabular-nums' : 'font-mono'}`}>{ArtifactWords.name(artifact)}</span>
    </span>
  );
}
