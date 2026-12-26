import type { KeyboardEvent, Ref } from 'react';
import { ArrowLeft } from '@mynaui/icons-react';
import { PreviewFrame } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/components/PreviewFrame';
import { IconButton } from '@/components/common/IconButton';
import { DemoCorner } from '@/pages/side-panel-diff-review/lib/demoCorner';

// The preview's own view, drawn as the app's is (see PreviewView), but for its Reload and Open in
// browser: a back arrow, which backRef gets, or Escape, back to the list; its title and its file;
// and its page (html), which stays as you left it while another tab or the diff is in view.
interface DemoPreviewProps {
  title: string;
  file: string;
  html: string;
  clear: keyof typeof DemoCorner.CLEAR;
  backRef: Ref<HTMLButtonElement>;
  onBack: () => void;
}

export function DemoPreview({ title, file, html, clear, backRef, onBack }: DemoPreviewProps) {
  function handleBack() {
    onBack();
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    onBack();
  }

  return (
    <div tabIndex={-1} onKeyDown={handleKeyDown} className="flex h-full animate-in flex-col transition-none duration-200 outline-none fade-in-0 slide-in-from-right-4 motion-reduce:animate-none">
      <header className={`flex shrink-0 items-center gap-1 pt-2.5 pb-2 pl-2 ${DemoCorner.CLEAR[clear]}`}>
        <IconButton ref={backRef} label="Back to the artifacts" title="Back (Esc)" onClick={handleBack}>
          <ArrowLeft size={14} aria-hidden="true" />
        </IconButton>
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="truncate text-small font-medium text-foreground">{title}</p>
          <p className="truncate font-mono text-caption text-muted-foreground">{file}</p>
        </div>
      </header>
      <div className="min-h-0 flex-1 border-t border-border">
        <PreviewFrame html={html} title={title} />
      </div>
    </div>
  );
}
