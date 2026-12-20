import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { Edit, FilePlus, FileText, Terminal } from '@mynaui/icons-react';
import type { ChatLine } from '../lib/interfaces/ChatLine';
import { LineCounts } from './LineCounts';

// The icon before each kind of step, as the conversation draws one.
const ICONS = { Read: FileText, Edited: Edit, Created: FilePlus, Ran: Terminal };

// A run of steps Claude took between messages, kept together, or a message on its own.
type Block = { id: string; steps: ChatLine[] } | ChatLine;

// lines in blocks: each run of steps one block, and each message one of its own.
function blocksOf(lines: ChatLine[]) {
  const blocks: Block[] = [];
  for (const line of lines) {
    const last = blocks.at(-1);
    if (line.kind === 'step' && last && 'steps' in last) last.steps.push(line);
    else blocks.push(line.kind === 'step' ? { id: line.id, steps: [line] } : line);
  }
  return blocks;
}

// The conversation of a demo, as the chat draws it, scrolled to its end as it grows:
// your message in its grey bubble at the right, each step Claude took on a line of its
// own in the chat's grey, with its icon, verb and what it acted on, and its line counts,
// or "exit 1" when its command failed, and Claude's replies. Under a step that made
// something (see ChatLine.artifact), renderArtifact, when given, draws what goes there.
// Under it all, the text box, which takes no typing here.
//
// Its look: 20px in, starting under the side panel's button, its blocks 12px apart, and
// the text box 12px above the chat's bottom edge, as in the app.
interface DemoChatProps {
  lines: ChatLine[];
  renderArtifact?: (artifact: string) => ReactNode;
}

export function DemoChat({ lines, renderArtifact }: DemoChatProps) {
  const scroller = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = scroller.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [lines.length]);

  return (
    <>
      <div
        ref={scroller}
        className="min-h-0 flex-1 overflow-y-auto px-5 pt-11 pb-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]"
      >
        <div className="flex flex-col gap-3">
          {blocksOf(lines).map((block) => {
            if ('steps' in block) {
              return (
                <div key={block.id} className="flex flex-col">
                  {block.steps.map((step) => (
                    <div key={step.id} className="flex min-w-0 flex-col">
                      <StepLine step={step} />
                      {step.artifact && renderArtifact ? <div className="py-1 pl-5">{renderArtifact(step.artifact)}</div> : null}
                    </div>
                  ))}
                </div>
              );
            }
            if (block.kind === 'you') {
              return (
                <div key={block.id} className="flex justify-end">
                  <p className="max-w-[78%] rounded-[10px] bg-secondary px-3 py-2.5 text-reply text-foreground">{block.text}</p>
                </div>
              );
            }
            return (
              <p key={block.id} className="text-reply text-foreground">
                {block.text}
              </p>
            );
          })}
        </div>
      </div>
      <div className="shrink-0 px-4 pb-3">
        <div className="rounded-[12px] border border-border bg-card px-3.5 py-3 text-prompt text-chat-muted select-none">Message the agent</div>
      </div>
    </>
  );
}

// A step Claude took (step), on its line: its icon, its verb, what it acted on, cut short
// to the line, then its line counts or "exit 1".
interface StepLineProps {
  step: ChatLine;
}

function StepLine({ step }: StepLineProps) {
  const Icon = ICONS[step.verb ?? 'Ran'];
  return (
    <div className="flex min-w-0 items-center gap-2 py-0.5 select-none">
      <Icon size={12} stroke={2} aria-hidden="true" className="shrink-0 text-chat-muted" />
      <span className="shrink-0 text-small text-chat-muted">{step.verb}</span>
      <span className="min-w-0 truncate text-small text-step-target">{step.text}</span>
      <LineCounts additions={step.additions ?? 0} deletions={step.deletions ?? 0} />
      {step.failed ? <span className="shrink-0 font-mono text-micro text-chat-muted tabular-nums">exit 1</span> : null}
    </div>
  );
}
