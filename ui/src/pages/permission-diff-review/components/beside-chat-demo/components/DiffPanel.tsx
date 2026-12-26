import { useEffect, useRef, type KeyboardEvent } from 'react';
import { X } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { DemoDiff } from '@/pages/permission-diff-review/components/DemoDiff';
import { LineCounts } from '@/pages/permission-diff-review/components/LineCounts';
import { PromptButtons } from '@/pages/permission-diff-review/components/PromptButtons';
import type { Answer } from '@/pages/permission-diff-review/lib/interfaces/PromptedChatProps';
import type { SampleChange } from '@/pages/permission-diff-review/lib/interfaces/SampleChange';
import { PromptWords } from '@/pages/permission-diff-review/lib/promptWords';

// The side panel with all of the change: beside the chat, or where there's no room for both,
// over it (covering), as the app's side panel is. Over the chat, it asks the question itself, and
// Escape closes it, as it does the app's, rather than deny. It takes the focus as it opens.
interface DiffPanelProps {
  sample: SampleChange;
  covering: boolean;
  onClose: () => void;
  onAnswer: (answer: Answer) => void;
}

export function DiffPanel({ sample, covering, onClose, onAnswer }: DiffPanelProps) {
  const panelRef = useRef<HTMLElement>(null);
  const { path, additions, deletions } = sample;

  useEffect(() => {
    panelRef.current?.focus({ preventScroll: true });
  }, []);

  function handleKeyDown(event: KeyboardEvent) {
    if (!covering || event.defaultPrevented || event.key !== 'Escape') return;
    event.preventDefault();
    onClose();
  }

  function handleClose() {
    onClose();
  }

  return (
    <section
      ref={panelRef}
      aria-label={`Change to ${path}`}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className={`flex animate-in flex-col bg-background duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] outline-none fade-in-0 slide-in-from-right-8 motion-reduce:animate-none ${covering ? 'absolute inset-0 z-10' : 'min-w-0 flex-1 border-l border-border'}`}
    >
      <header className="flex h-11 shrink-0 items-center gap-2 border-b border-border pr-2 pl-4">
        <p title={path} className="min-w-0 truncate text-control font-medium">
          {path}
        </p>
        <LineCounts additions={additions} deletions={deletions} />
        <div className="ml-auto flex">
          <IconButton label="Close the diff" tooltip="Close the diff" onClick={handleClose}>
            <X size={14} aria-hidden="true" />
          </IconButton>
        </div>
      </header>
      <DemoDiff sample={sample} size="panel" wraps />
      {covering && (
        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border px-4 py-3">
          <p className="min-w-0 text-label wrap-anywhere">{PromptWords.question(sample)}</p>
          <div className="ml-auto">
            <PromptButtons path={path} escapeDenies={false} onAnswer={onAnswer} />
          </div>
        </footer>
      )}
    </section>
  );
}
