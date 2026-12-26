import { TurnError } from '@/components/claude-input/components/message-list/components/turn/components/TurnError';
import type { DemoHost } from '../lib/demoHost';
import { DemoStatus } from '../lib/demoStatus';
import { ErrorWords } from '../lib/errorWords';
import { SelfRepair } from '../lib/selfRepair';
import { DemoApp } from './demo-app/DemoApp';
import { DemoStage } from './demo-app/DemoStage';
import { FixButton } from './FixButton';
import { HostRowButton } from './HostRowButton';
import { SelfRepairBanner } from './SelfRepairBanner';

// Option D: as something fails on a host, the app finds out what and repairs it by itself, as
// far as it can, and asks you only for what it can't do. One banner says so across every chat
// there, and every session that was cut off goes on by itself.
export function SelfRepairDemo() {
  return <DemoStage canRestart>{(host) => <RepairsItself host={host} />}</DemoStage>;
}

interface RepairsItselfProps {
  host: DemoHost;
}

function RepairsItself({ host }: RepairsItselfProps) {
  const repair = SelfRepair.useSelfRepair(host);
  const { name } = host.words;
  const problem = host.problem();
  const busy = host.activity() !== undefined;
  const signsIn = problem === 'signed-out';
  const restarts = signsIn && host.signInFailed() && host.restartHelpsSignIn();
  const fix = restarts ? 'Restart' : signsIn ? 'Sign in' : 'Try now';
  const asksYou = !busy && !repair.waitsForClaude() && (signsIn || problem === 'unreachable');

  function handleFix() {
    if (restarts) repair.restartOnceDone();
    else if (signsIn) host.signIn();
    else host.connect();
  }

  return (
    <DemoApp
      host={host}
      hostRow={
        (problem !== undefined || busy) && (
          <HostRowButton
            label={asksYou ? `${fix} on ${name}` : `${name}, ${DemoStatus.of(host).words.toLowerCase()}`}
            name={name}
            state={asksYou ? fix : DemoStatus.of(host).words}
            disabled={!asksYou}
            onClick={handleFix}
          />
        )
      }
      banner={<SelfRepairBanner host={host} repair={repair} />}
      statusFix={
        asksYou && (
          <FixButton label={`${fix} on ${name}`} onClick={handleFix}>
            {fix}
          </FixButton>
        )
      }
      endingOf={(turn) => <TurnError text={ErrorWords.ofTurn(turn, host.words)} />}
    />
  );
}
