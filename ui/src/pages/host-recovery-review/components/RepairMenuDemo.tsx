import { useRef, useState } from 'react';
import { ChevronDown } from '@mynaui/icons-react';
import { TurnError } from '@/components/claude-input/components/message-list/components/turn/components/TurnError';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { DemoHost } from '../lib/demoHost';
import { DemoStatus } from '../lib/demoStatus';
import { ErrorWords } from '../lib/errorWords';
import { OpenMenu } from '../lib/openMenu';
import { RepairOutcome, type Repair } from '../lib/repairOutcome';
import { ChatBanner } from './ChatBanner';
import { DemoApp } from './demo-app/DemoApp';
import { DemoStage } from './demo-app/DemoStage';
import { FixButton } from './FixButton';
import { HostRowButton } from './HostRowButton';
import { RepairMenu } from './RepairMenu';
import { RepairMenuRows } from './RepairMenuRows';
import { RestartDialog } from './RestartDialog';

// Option C: the app says what claude or ssh said, and offers every repair it knows in one menu,
// Repair, wherever the host shows, for you to pick from. What came of the one you picked last
// shows beside it.
export function RepairMenuDemo() {
  return <DemoStage canRestart>{(host) => <RepairByMenu host={host} />}</DemoStage>;
}

interface RepairByMenuProps {
  host: DemoHost;
}

function RepairByMenu({ host }: RepairByMenuProps) {
  const [last, setLast] = useState<Repair | undefined>(undefined);
  const [restarting, setRestarting] = useState(false);
  const openedFromRef = useRef<HTMLElement>(null);
  const { name } = host.words;
  const busy = host.activity() !== undefined;
  const wrong = host.problem() !== undefined || busy;
  const outcome = RepairOutcome.of(host, last);

  function handleRepair(repair: Repair) {
    if (repair === 'restart') {
      openedFromRef.current = OpenMenu.button();
      setRestarting(true);
      return;
    }
    setLast(repair);
    if (repair === 'reconnect') host.connect();
    if (repair === 'sign-in') host.signIn();
    if (repair === 'reinstall') host.reinstall();
    if (repair === 'continue') host.continueAll();
  }

  function handleRestarted() {
    setLast('restart');
  }

  const outcomeLine = outcome && (
    <span role="status" className={`min-w-0 text-small ${outcome.failed ? 'text-destructive' : 'text-muted-foreground'}`}>
      {outcome.words}
    </span>
  );

  return (
    <>
      <DemoApp
        host={host}
        hostRow={
          wrong && (
            <RepairMenu host={host} onRepair={handleRepair}>
              <HostRowButton label={`Repair ${name}`} name={name} state={busy ? DemoStatus.of(host).words : 'Repair'} />
            </RepairMenu>
          )
        }
        banner={
          host.isOffline() && (
            <ChatBanner tone="offline" words={`${name} is offline.`} note={outcome?.words}>
              <RepairMenu host={host} onRepair={handleRepair}>
                <button type="button" disabled={busy} className={DIALOG_BUTTONS_SMALL.secondary}>
                  Repair
                  <ChevronDown size={14} aria-hidden="true" />
                </button>
              </RepairMenu>
            </ChatBanner>
          )
        }
        statusFix={
          wrong &&
          !busy && (
            <RepairMenu host={host} onRepair={handleRepair}>
              <FixButton label={`Repair ${name}`}>
                Repair
                <ChevronDown size={12} aria-hidden="true" />
              </FixButton>
            </RepairMenu>
          )
        }
        menuRows={<RepairMenuRows host={host} onRepair={handleRepair} />}
        hostsNote={outcomeLine && <p className="pt-3 pl-1.5">{outcomeLine}</p>}
        endingOf={(turn) => (
          <>
            <TurnError text={ErrorWords.ofTurn(turn, host.words)} />
            {!host.isOffline() && (
              <div className="-mt-5 mb-4 flex flex-wrap items-center gap-2">
                <RepairMenu host={host} onRepair={handleRepair}>
                  <button type="button" disabled={busy} className={DIALOG_BUTTONS_SMALL.secondary}>
                    Repair
                    <ChevronDown size={14} aria-hidden="true" />
                  </button>
                </RepairMenu>
                {outcomeLine}
              </div>
            )}
          </>
        )}
      />
      <RestartDialog host={host} open={restarting} onOpenChange={setRestarting} returnFocusTo={openedFromRef} onRestarted={handleRestarted} />
    </>
  );
}
