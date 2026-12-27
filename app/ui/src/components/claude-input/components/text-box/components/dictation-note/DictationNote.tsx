import { X } from '@mynaui/icons-react';
import type { DictationNoteKind } from '@/components/claude-input/lib/dictation/dictation';
import { IconButton } from '@/components/common/IconButton';
import { SpeechModelNote } from './components/SpeechModelNote';

// What each note says went wrong, and what to do about it, for every note but those of the
// speech model.
const WENT_WRONG = new Map<DictationNoteKind, string>([
  ['no-microphone', 'No microphone found. Plug one in, then click the microphone again.'],
  ['blocked', "Floqix isn't allowed to use the microphone. Allow it in your operating system's privacy settings, then click the microphone again."],
  ['microphone-failed', "Couldn't turn on the microphone. Another app may be using it. Try again in a moment."],
  ['no-speech', 'No speech detected. Check that your microphone is on, then try again.'],
  ['not-transcribed', "Couldn't transcribe what you said. Press ✓ to try again."],
]);

// The line over the text when there's something to say about dictation (note, see
// Dictation), where "Editing queued message" goes: the speech model it needs first (see
// SpeechModelNote), or in red, what went wrong, with an ✕ that closes it (onClose). Its
// buttons go once they're pressed, so each hands the focus to the text (onReturnToText).
interface DictationNoteProps {
  note: DictationNoteKind;
  onClose: () => void;
  onReturnToText: () => void;
}

export function DictationNote({ note, onClose, onReturnToText }: DictationNoteProps) {
  function handleClose() {
    onClose();
    onReturnToText();
  }

  if (note === 'model' || note === 'model-corrupted') {
    return <SpeechModelNote corrupted={note === 'model-corrupted'} onClose={handleClose} onReturnToText={onReturnToText} />;
  }

  return (
    <div role="alert" className="flex items-center gap-2 px-3 pt-3">
      <p className="min-w-0 flex-1 text-small-relaxed text-destructive">{WENT_WRONG.get(note)}</p>
      <IconButton label="Close" onClick={handleClose}>
        <X size={14} aria-hidden="true" />
      </IconButton>
    </div>
  );
}
