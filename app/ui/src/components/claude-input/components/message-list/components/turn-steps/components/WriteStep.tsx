// Adapted from the reference design's row for a file an agent changed; see
// THIRD_PARTY_NOTICES.md. Modified from the original: written for the steps this app
// keeps (see src/components/claude-input/lib/tab-claude-manager/tab-claude/claude-steps/claudeSteps.main.ts), with icons from our set;
// shown on its own with its diff open, never folded away, as the Claude Code extension
// for VS Code shows a change, as the user asked; and, as the user asked, the file named
// by its path, wrapped onto more lines at any character, as that extension wraps a
// path, rather than by its name alone, truncated.

import { memo } from 'react';
import { Edit, FilePlus, Spinner } from '@mynaui/icons-react';
import { FilePaths } from '@/components/claude-input/components/message-list/lib/filePaths';
import { StepLabels } from '@/components/claude-input/components/message-list/lib/step-labels/stepLabels';
import { Diff } from '@/components/claude-input/components/Diff';
import type { ToolStep } from '@/lib/bridge';
import { LoopAnimation } from '@/lib/loopAnimation';

// The chat's grey, 64% of near-black; and the theme's green and red.
const MUTED = 'text-chat-muted';
const GREEN = 'text-success';
const RED = 'text-destructive';

// A path: its folders in the chat's passive grey, 48% of near-black, and the
// file's name at 80%.
const FOLDERS = 'text-chat-passive';
const NAME = 'text-path-name';

// A file Claude changed (step, a write, see
// src/components/claude-input/lib/tab-claude-manager/tab-claude/claude-steps/claudeSteps.main.ts), on a line of its own: a 12px mark,
// "Edited" or "Created" in the chat's grey, the file, then how many lines it added in
// green and took away in red, in 10px figures. While Claude writes it, the line says
// "Editing" with a spinner; when the write failed, "failed" in red; and when you stopped
// Claude in the middle of it, "stopped" in the grey.
//
// The file is named by its path from the folder Claude works in (cwd), such as
// src\notes.txt, or by its absolute path when it's anywhere else, as the user asked. A
// path too long for the line wraps at any character, as the Claude Code extension for
// VS Code wraps one, so each line is full and the file's name always shows. The lines
// it wraps onto start under "Edited", with the icon beside the first.
//
// Under the line is the change itself, open and never folded away, as the Claude Code
// extension for VS Code shows it, as the user asked, as a diff (see Diff.tsx beside
// this file), or why the write failed, in red.
//
// Drawn again only when its step or folder changes, as its diff can be hundreds of lines
// and the conversation is drawn again with each step Claude takes.
interface WriteStepProps {
  step: ToolStep;
  cwd?: string;
}

export const WriteStep = memo(function WriteStep({ step, cwd }: WriteStepProps) {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();
  const label = StepLabels.stepLabel(step);
  // StepLabels.stepLabel names every write, so this only tells TypeScript that it
  // named this one.
  if (!label) return null;
  const Icon = step.file?.added ? FilePlus : Edit;
  const { folders, name } = FilePaths.splitPath(StepLabels.writePath(step, cwd));
  const failed = step.status === 'failed';
  const patch = step.file?.patch;

  return (
    <div className="flex min-w-0 max-w-full flex-col">
      <div className="flex w-full min-w-0 items-start gap-2 py-0.5 pr-1 select-none">
        <Icon size={12} stroke={2} aria-hidden="true" className={`mt-0.5 shrink-0 ${MUTED}`} />
        {/* One run of text, so a long path wraps like a sentence. The 1px after the
            verb and the space's 3px make a 4px gap. What follows the path sits at the
            top of its 16px line, as it's smaller than the text. */}
        <span className="min-w-0 text-small">
          <span className={`mr-px ${MUTED}`}>{StepLabels.stepVerb(step, label)}</span>{' '}
          <span className="break-all">
            <span className={FOLDERS}>{folders}</span>
            <span className={NAME}>{name}</span>
          </span>
          {step.file && step.file.additions > 0 ? (
            <span className={`ml-1 align-top font-mono text-micro tabular-nums ${GREEN}`}>+{step.file.additions}</span>
          ) : null}
          {step.file && step.file.deletions > 0 ? (
            <span className={`ml-1 align-top font-mono text-micro tabular-nums ${RED}`}>&minus;{step.file.deletions}</span>
          ) : null}
          {step.status === 'running' ? (
            <Spinner ref={spin} size={12} stroke={2} aria-label="running" className={`mt-0.5 ml-2 inline-block align-top ${MUTED}`} />
          ) : null}
          {failed ? <span className={`ml-2 align-top font-mono text-micro tabular-nums ${RED}`}>failed</span> : null}
          {step.status === 'stopped' ? <span className={`ml-2 align-top font-mono text-micro ${MUTED}`}>stopped</span> : null}
        </span>
      </div>
      {patch || (failed && step.error) ? (
        <div className="flex flex-col gap-1.5 px-1 pt-0.5 pb-1">
          {patch ? <Diff patch={patch} cut={step.file?.patchCut} /> : null}
          {failed && step.error ? (
            <p className={`border border-destructive-border bg-background px-2.5 py-1.5 text-small-relaxed whitespace-pre-wrap ${RED}`}>
              {step.error.trim()}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
});

