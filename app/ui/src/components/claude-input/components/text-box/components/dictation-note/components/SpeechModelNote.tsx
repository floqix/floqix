import { X } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { IconButton } from '@/components/common/IconButton';
import { MeterBar } from '@/components/common/MeterBar';
import { MeterSizes } from '@/components/common/lib/meter-size/meterSizes';
import { MeterTones } from '@/components/common/lib/meter-tone/meterTones';
import { SpeechModel } from '../../../lib/speechModel';

// The line over the text while the speech model, which transcribes what you say, isn't
// there yet: what it's for and how big it is, before anything downloads, then how much of
// it has come, and once it's there, that you can speak, as the microphone never goes on
// by itself; or, in red, what went wrong with it. When the one there was corrupted
// (corrupted), what you said waits for the new one, so the ✓ is what to press then.
// onClose closes it, and onReturnToText puts the focus in the text, for you to type on
// while it downloads.
interface SpeechModelNoteProps {
  corrupted: boolean;
  onClose: () => void;
  onReturnToText: () => void;
}

export function SpeechModelNote({ corrupted, onClose, onReturnToText }: SpeechModelNoteProps) {
  const status = SpeechModel.useSpeechModelStatus();
  if (!status) return null;

  function handleDownload() {
    SpeechModel.download();
    onReturnToText();
  }

  function handleCancel() {
    SpeechModel.cancelDownload();
    onClose();
  }

  if (status.state === 'ready') {
    return (
      <div role="status" className="flex items-center gap-2 px-3 pt-3">
        <p className="min-w-0 flex-1 text-small text-chat-muted">
          {corrupted ? 'Ready. Press ✓ to transcribe what you said.' : 'Ready. Click the microphone and speak.'}
        </p>
        <IconButton label="Close" onClick={onClose}>
          <X size={14} aria-hidden="true" />
        </IconButton>
      </div>
    );
  }

  if (status.state === 'downloading') {
    return (
      <div className="flex items-center gap-2 px-3 pt-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <p className="text-small text-chat-muted tabular-nums">
            Downloading the speech model: {status.downloadedMb} of {status.totalMb} MB
          </p>
          <MeterBar parts={[{ value: status.downloadedMb, tone: MeterTones.ACCENT_BLUE }]} total={status.totalMb} size={MeterSizes.SMALL} />
        </div>
        <button type="button" onClick={handleCancel} className={DIALOG_BUTTONS_SMALL.secondary}>
          Cancel
        </button>
      </div>
    );
  }

  const wentWrong = wentWrongWith(status.state, status.totalMb, corrupted);
  return (
    <div role={wentWrong ? 'alert' : 'status'} className="flex items-center gap-2 px-3 pt-3">
      <p className={`min-w-0 flex-1 text-small-relaxed ${wentWrong ? 'text-destructive' : 'text-chat-muted'}`}>
        {wentWrong ??
          `Your speech is transcribed on your local machine and never leaves it. That takes a speech model, ${status.totalMb} MB, downloaded once. It supports only English for now.`}
      </p>
      <button type="button" onClick={onClose} className={DIALOG_BUTTONS_SMALL.secondary}>
        Not now
      </button>
      <button type="button" onClick={handleDownload} className={DIALOG_BUTTONS_SMALL.primary}>
        {status.state === 'missing' ? 'Download' : 'Try again'}
      </button>
    </div>
  );
}

// What went wrong with the speech model in its state (see SpeechModelStatus), in red, or
// nothing when nothing did.
function wentWrongWith(state: string, totalMb: number, corrupted: boolean) {
  switch (state) {
    case 'failed':
      return "Couldn't download the speech model. Check your internet connection, then try again.";
    case 'no-space':
      return `There isn't enough disk space for the speech model, which takes ${totalMb} MB. Free some up, then try again.`;
    case 'missing':
      return corrupted ? 'The speech model is corrupted. Download it again to transcribe what you said.' : undefined;
    default:
      return undefined;
  }
}
