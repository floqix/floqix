import { X } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { IconButton } from '@/components/common/IconButton';
import { MeterBar } from '@/components/common/MeterBar';
import { MicrophoneSetup } from '../../../lib/microphoneSetup';

// The line over the text while the microphone needs something before it can listen (setup),
// where "Editing queued message" goes in the app's text box: the speech model to download
// the first time, asked for before anything downloads, then how far the download is, then
// that it's ready, as the microphone never goes on by itself; or, in red, that there's no
// microphone.
interface SetupNoteProps {
  setup: MicrophoneSetup;
}

export function SetupNote({ setup }: SetupNoteProps) {
  const note = setup.note();
  if (!note) return null;

  if (note === 'offer') {
    return (
      <div className="flex items-center gap-2 px-3 pt-3">
        <p className="min-w-0 flex-1 text-small-relaxed text-chat-muted">
          Your words are turned into text on this computer, so your voice never leaves it. That takes a speech model, about{' '}
          {MicrophoneSetup.MODEL_SIZE} MB, downloaded once.
        </p>
        <button type="button" onClick={setup.close} className={DIALOG_BUTTONS_SMALL.secondary}>
          Not now
        </button>
        <button type="button" onClick={setup.download} className={DIALOG_BUTTONS_SMALL.primary}>
          Download
        </button>
      </div>
    );
  }

  if (note === 'downloading') {
    return (
      <div className="flex items-center gap-2 px-3 pt-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <p className="text-small text-chat-muted tabular-nums">
            Downloading the speech model: {setup.downloaded()} of {MicrophoneSetup.MODEL_SIZE} MB
          </p>
          <MeterBar parts={[{ value: setup.downloaded(), tone: 'accent-blue' }]} total={MicrophoneSetup.MODEL_SIZE} thin />
        </div>
        <button type="button" onClick={setup.close} className={DIALOG_BUTTONS_SMALL.secondary}>
          Cancel
        </button>
      </div>
    );
  }

  const missing = note === 'no-microphone';
  return (
    <div role={missing ? 'alert' : 'status'} className="flex items-center gap-2 px-3 pt-3">
      <p className={`min-w-0 flex-1 text-small ${missing ? 'text-destructive' : 'text-chat-muted'}`}>
        {missing ? 'No microphone found. Plug one in, then click the microphone again.' : 'Ready. Click the microphone and speak.'}
      </p>
      <IconButton label="Close" onClick={setup.close}>
        <X size={14} aria-hidden="true" />
      </IconButton>
    </div>
  );
}
