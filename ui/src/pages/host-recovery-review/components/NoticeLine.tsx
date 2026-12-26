import { X } from '@mynaui/icons-react';
import { StepLine } from '@/components/StepLine';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { IconButton } from '@/components/common/IconButton';
import type { DemoHost } from '../lib/demo-host/demoHost';
import { DemoWords } from '../lib/demoWords';
import { RestartOffer } from './RestartOffer';

// What there's to say once everything works on a host: that Claude was cut off in some of the
// sessions, with one button to have it go on in all of them; or that nothing was wrong when you
// had the app reconnect, with a restart for what the checks can't see. In a row of the table it
// has an ✕ (closable), as it would stay there otherwise.
interface NoticeLineProps {
  host: DemoHost;
  closable?: boolean;
}

export function NoticeLine({ host, closable = false }: NoticeLineProps) {
  const notice = host.notice();
  if (!notice) return null;

  function handleClose() {
    host.dismiss();
  }

  return (
    <div className="flex items-start gap-2">
      <div className="min-w-0 flex-1">{notice === 'cut-off' ? <CutOff host={host} /> : <NothingWrong host={host} />}</div>
      {closable && (
        <IconButton label="Close" onClick={handleClose}>
          <X size={14} aria-hidden="true" />
        </IconButton>
      )}
    </div>
  );
}

// The sessions Claude was cut off in, and Continue for all of them at once.
interface CutOffProps {
  host: DemoHost;
}

function CutOff({ host }: CutOffProps) {
  const sessions = DemoWords.sessions(host.sessions().cutOff().length);

  function handleContinue() {
    host.continueAll();
  }

  return (
    <StepLine state="needs" title={`Claude was cut off in ${sessions}`}>
      <div className="flex flex-col items-start gap-2 pb-1">
        <p className="max-w-[72ch] text-small-relaxed text-pretty text-muted-foreground">
          Continue asks it to go on from where it stopped, which can repeat its last step.
        </p>
        <button type="button" onClick={handleContinue} className={DIALOG_BUTTONS_SMALL.primary}>
          Continue {sessions}
        </button>
      </div>
    </StepLine>
  );
}

// That everything works, and what's left to try if Claude still fails there.
interface NothingWrongProps {
  host: DemoHost;
}

function NothingWrong({ host }: NothingWrongProps) {
  return (
    <StepLine state="done" title={`Everything works on ${host.words.name}`}>
      <div className="flex flex-col items-start gap-2 pb-1">
        <p className="max-w-[72ch] text-small-relaxed text-pretty text-muted-foreground">If Claude still has problems there, restart the {host.words.runner}.</p>
        <RestartOffer host={host} quiet />
      </div>
    </StepLine>
  );
}
