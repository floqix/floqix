import { useRef, useState } from 'react';
import { Refresh } from '@mynaui/icons-react';
import { DropdownMenu } from 'radix-ui';
import { TurnError } from '@/components/claude-input/components/message-list/components/turn/components/TurnError';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { MenuStyles } from '@/components/common/lib/menuStyles';
import type { DemoHost } from '../lib/demoHost';
import { DemoStatus } from '../lib/demoStatus';
import { DemoWords } from '../lib/demoWords';
import { ErrorWords } from '../lib/errorWords';
import { OpenMenu } from '../lib/openMenu';
import { ReconnectCheck } from '../lib/reconnectCheck';
import { ChatBanner } from './ChatBanner';
import { DemoApp } from './demo-app/DemoApp';
import { DemoStage } from './demo-app/DemoStage';
import { FixButton } from './FixButton';
import { HostRowButton } from './HostRowButton';
import { ReconnectDialog } from './ReconnectDialog';
import { ReconnectSteps } from './ReconnectSteps';

// Option B, the user's own idea: Reconnect, one button wherever the host shows, which checks
// what has to work there one by one, stops at what doesn't with its fix, and then has every
// session that was cut off go on. A rejected sign-in, which a chat finds, ends the turn in the
// same check.
export function ReconnectDemo() {
  return <DemoStage canRestart>{(host) => <Reconnect host={host} />}</DemoStage>;
}

interface ReconnectProps {
  host: DemoHost;
}

function Reconnect({ host }: ReconnectProps) {
  const [open, setOpen] = useState(false);
  const openedFromRef = useRef<HTMLElement>(null);
  const { words } = host;
  const problem = host.problem();
  const busy = host.activity() !== undefined;
  const wrong = problem !== undefined || busy;

  // Reconnect tries to reach a host that's offline at once, as Retry does today.
  function handleReconnect() {
    openedFromRef.current = OpenMenu.button();
    setOpen(true);
    if (host.problem() !== 'signed-out') host.connect();
  }

  return (
    <>
      <DemoApp
        host={host}
        hostRow={
          wrong && <HostRowButton label={`Reconnect ${words.name}`} name={words.name} state={busy ? DemoStatus.of(host).words : 'Reconnect'} onClick={handleReconnect} />
        }
        banner={host.isOffline() && <OfflineBanner host={host} onReconnect={handleReconnect} />}
        statusFix={
          problem !== undefined &&
          !busy && (
            <FixButton label={`Reconnect ${words.name}`} onClick={handleReconnect}>
              Reconnect
            </FixButton>
          )
        }
        menuRows={
          <DropdownMenu.Item onSelect={handleReconnect} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
            <Refresh size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
            <span className="min-w-0 truncate">Reconnect</span>
          </DropdownMenu.Item>
        }
        endingOf={(turn, sessionId) =>
          turn.why === 'sign-in' && problem === 'signed-out' ? (
            <ReconnectCard host={host} />
          ) : (
            <>
              <TurnError text={ErrorWords.ofTurn(turn, words)} />
              {!host.isOffline() && problem === undefined && <ContinueButtons host={host} sessionId={sessionId} />}
            </>
          )
        }
      />
      <ReconnectDialog host={host} open={open} onOpenChange={setOpen} returnFocusTo={openedFromRef} />
    </>
  );
}

// Why the host is offline, with Reconnect (onReconnect), or that it's starting or restarting,
// which the app waits for by itself.
interface OfflineBannerProps {
  host: DemoHost;
  onReconnect: () => void;
}

function OfflineBanner({ host, onReconnect }: OfflineBannerProps) {
  const { words } = host;
  const activity = host.activity();

  function handleReconnect() {
    onReconnect();
  }

  if (activity === 'restarting') return <ChatBanner tone="busy" words={`${words.name} is restarting.`} />;
  if (activity === 'starting') return <ChatBanner tone="busy" words="Starting the container…" />;
  return (
    <ChatBanner tone="offline" words={`${words.name} is offline.`} note={host.problem() === 'stopped' ? `${DemoWords.theRunner(words)} isn't running.` : `${words.noAnswer}.`}>
      <button type="button" disabled={activity !== undefined} onClick={handleReconnect} className={DIALOG_BUTTONS_SMALL.secondary}>
        {activity === 'connecting' ? (
          'Connecting'
        ) : (
          <>
            <Refresh size={14} aria-hidden="true" />
            Reconnect
          </>
        )}
      </button>
    </ChatBanner>
  );
}

// The card a turn ends in once Claude stops there on something the check finds: the check
// itself, which has gone through already by the time you look.
interface ReconnectCardProps {
  host: DemoHost;
}

function ReconnectCard({ host }: ReconnectCardProps) {
  const check = ReconnectCheck.useReconnectCheck(host, true);
  const title = `Reconnect ${host.words.name}`;

  return (
    <div className="flex flex-col gap-1.5">
      <section aria-label={title} className="flex flex-col gap-1.5 rounded-2xl border bg-card px-4 py-3.5">
        <h4 className="text-title text-foreground">{title}</h4>
        <ReconnectSteps host={host} check={check} />
      </section>
      <div aria-hidden="true" className="h-4" />
    </div>
  );
}

// What has a session that was cut off go on, under why it stopped: Continue, which asks Claude
// to go on in this one (sessionId), and in every other there too, where there are more.
interface ContinueButtonsProps {
  host: DemoHost;
  sessionId: number;
}

function ContinueButtons({ host, sessionId }: ContinueButtonsProps) {
  const cutOff = host.sessions().cutOff();
  if (!cutOff.some((session) => session.id === sessionId)) return null;

  function handleContinue() {
    host.send(sessionId);
  }

  function handleContinueAll() {
    host.continueAll();
  }

  return (
    <div className="-mt-5 mb-4 flex flex-wrap gap-2">
      <button type="button" onClick={handleContinue} className={DIALOG_BUTTONS_SMALL.primary}>
        Continue
      </button>
      {cutOff.length > 1 && (
        <button type="button" onClick={handleContinueAll} className={DIALOG_BUTTONS_SMALL.secondary}>
          Continue all {cutOff.length} sessions
        </button>
      )}
    </div>
  );
}
