import { X } from '@mynaui/icons-react';
import type { DictationNoteKind } from '@/components/claude-input/lib/dictation/dictation-note-kind/dictationNoteKind';
import { IconButton } from '@/components/common/IconButton';
import { SpeechModelNote } from './components/SpeechModelNote';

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

  if (note.needsModel()) {
    return <SpeechModelNote corrupted={note.isModelCorrupted()} onClose={handleClose} onReturnToText={onReturnToText} />;
  }

  return (
    <div role="alert" className="flex items-center gap-2 px-3 pt-3">
      <p className="min-w-0 flex-1 text-small-relaxed text-destructive">{note.wentWrong()}</p>
      <IconButton label="Close" onClick={handleClose}>
        <X size={14} aria-hidden="true" />
      </IconButton>
    </div>
  );
}
