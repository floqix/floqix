import { X } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { IconButton } from '@/components/common/IconButton';
import { MeterBar } from '@/components/common/MeterBar';
import { SpeechModel } from '../../../lib/speech-model/speechModel';

// The line over the text while the speech model isn't there yet, which turns what you say
// into text: what it's for and how big it is, before anything downloads, then how much of it
// has come, and once it's there, that you can speak, as the microphone never goes on by
// itself; or, in red, what went wrong with it. When the one there was damaged (damaged),
// what you said waits for the new one, so the ✓ is what to press then. onClose closes it, and
// onReturnToText puts the focus in the text, for you to type on while it downloads.
interface SpeechModelNoteProps {
  damaged: boolean;
  onClose: () => void;
  onReturnToText: () => void;
}

export function SpeechModelNote({ damaged, onClose, onReturnToText }: SpeechModelNoteProps) {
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
          {damaged ? 'Ready. Press ✓ to turn what you said into text.' : 'Ready. Click the microphone and speak.'}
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
          <MeterBar parts={[{ value: status.downloadedMb, tone: 'accent-blue' }]} total={status.totalMb} size="small" />
        </div>
        <button type="button" onClick={handleCancel} className={DIALOG_BUTTONS_SMALL.secondary}>
          Cancel
        </button>
      </div>
    );
  }

  const wentWrong = {
    failed: "Couldn't download the speech model. Check your internet connection, then try again.",
    'no-room': `There's no room on your disk for the speech model, which takes ${status.totalMb} MB. Make some, then try again.`,
    missing: damaged ? "The speech model on this computer is damaged. Download it again to turn what you said into text." : undefined,
  }[status.state];
  return (
    <div role={wentWrong ? 'alert' : 'status'} className="flex items-center gap-2 px-3 pt-3">
      <p className={`min-w-0 flex-1 text-small-relaxed ${wentWrong ? 'text-destructive' : 'text-chat-muted'}`}>
        {wentWrong ??
          `Your words are turned into text on this computer, so your voice never leaves it. That takes a speech model, ${status.totalMb} MB, downloaded once. It knows only English for now.`}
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
