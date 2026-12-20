import type { KeyboardEvent, ReactNode } from 'react';
import { Diff } from '@/components/claude-input/components/Diff';
import { StopKeys } from '@/components/claude-input/stopKeys';
import type { PermissionRequest } from '@/lib/bridge';

// The permission prompt's card, as PermissionPrompt draws it, but for its answers, which
// each demo draws its own way: the question, with why claude asks under it, then what
// it's about, the diff or the command, and then the answers (children). Or the answers
// sit beside the question (beside), at its right, with what it's about under both.
//
// As on the real card, Escape or Ctrl+C anywhere on it denies (onDeny), unless something
// in it took the key first, such as a menu closing, and Enter doesn't press an Allow. It
// doesn't take the focus as it comes, as the real one does, so the page doesn't scroll
// to it: click it first to try the keys.
interface AskCardProps {
  request: PermissionRequest;
  beside?: ReactNode;
  onDeny: () => void;
  children?: ReactNode;
}

export function AskCard({ request, beside, onDeny, children }: AskCardProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.defaultPrevented) return;
    if (StopKeys.isStopKey(event)) {
      event.preventDefault();
      onDeny();
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Enter' && event.target instanceof Element && event.target.closest('[data-allow]')) {
      event.preventDefault();
    }
  }

  const heading = (
    <>
      <p className="text-label break-words text-foreground">{request.question}</p>
      {request.reason && <p className="mt-0.5 text-small-relaxed break-words text-chat-muted">{request.reason}</p>}
    </>
  );

  return (
    <div
      data-ask-card=""
      role="group"
      aria-label="Permission request"
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className="rounded-2xl border bg-card px-4 py-3.5 outline-none"
    >
      {beside ? (
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1 pt-1">{heading}</div>
          {beside}
        </div>
      ) : (
        heading
      )}
      {request.patch !== undefined ? (
        <div className="mt-2">
          <Diff patch={request.patch} cut={request.patchCut} short />
        </div>
      ) : (
        request.subject && (
          <pre className="mt-2 max-h-32 overflow-auto rounded-md border border-border-strong bg-background px-2.5 py-1.5 font-mono text-small-code break-words whitespace-pre-wrap text-chat-muted [scrollbar-width:none]">
            {request.subject}
          </pre>
        )
      )}
      {children}
    </div>
  );
}
