import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { X } from '@mynaui/icons-react';
import type { Checkbox as RadixCheckbox } from 'radix-ui';
import { Checkbox } from '@/components/common/Checkbox';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { IconButton } from '@/components/common/IconButton';
import { AgeWords } from '@/lib/ageWords';
import { CopyStates } from '../lib/copy-state/copyStates';
import type { DemoSync } from '../lib/demo-sync/demoSync';
import type { DemoSkill } from '../lib/interfaces/DemoSkill';
import type { SkillCopy } from '../lib/interfaces/SkillCopy';
import { SyncWords } from '../lib/syncWords';
import { CopyStatus } from './CopyStatus';
import { PlaceIcon } from './PlaceIcon';
import { SyncIcon } from './SyncIcon';

// The dialog with a skill's projects, drawn in its demo rather than over the window: a checkbox for
// each one that's out of sync, all of them checked to start with, over those that need nothing.
// Resync copies to the ones checked, and the dialog stays to show how each one goes, with Try again
// where one fails. With nothing to resync, it only lists them. The ✕, Escape, the button at its foot
// or a click outside close it (onClose). It takes the focus as you open it, but not as the review
// does (focusOnOpen).
interface PickProjectsDialogProps {
  sync: DemoSync;
  skill: DemoSkill;
  focusOnOpen: boolean;
  onClose: () => void;
}

export function PickProjectsDialog({ sync, skill, focusOnOpen, onClose }: PickProjectsDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const copies = sync.copiesOf(skill.name);
  const summary = sync.summaryOf(skill.name);
  // The projects that were out of sync or being resynced as it opened, which keep their places as
  // they resync, those of them that are checked, and whether the resync has started.
  const [offered] = useState(() => [...summary.due(), ...summary.underWay()].map((copy) => copy.project.name));
  const [checked, setChecked] = useState<ReadonlySet<string>>(() => new Set(offered));
  const [started, setStarted] = useState(() => summary.underWay().some((copy) => copy.state === CopyStates.SYNCING));
  const offeredCopies = copies.filter((copy) => offered.includes(copy.project.name));
  const others = copies.filter((copy) => !offered.includes(copy.project.name));
  const due = offeredCopies.filter((copy) => copy.state.needsResync);
  const chosen = due.filter((copy) => checked.has(copy.project.name)).map((copy) => copy.project.name);
  const failed = summary.failed().length > 0;
  const title = offered.length > 0 ? `Resync ${skill.name}` : `${skill.name}'s projects`;

  useEffect(() => {
    if (focusOnOpen) dialogRef.current?.focus({ preventScroll: true });
  }, [focusOnOpen]);

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    onClose();
  }

  function handleCheckAll(on: RadixCheckbox.CheckedState) {
    setChecked(new Set(on === true ? due.map((copy) => copy.project.name) : []));
  }

  function handleCheck(project: string, on: boolean) {
    setChecked(on ? new Set([...checked, project]) : new Set([...checked].filter((name) => name !== project)));
  }

  function handleResync() {
    setStarted(true);
    sync.resync(skill.name, chosen);
    dialogRef.current?.focus({ preventScroll: true });
  }

  return (
    <div onKeyDown={handleKeyDown} className="absolute inset-0 z-30 flex items-center justify-center bg-scrim p-3">
      <button type="button" aria-label="Close dialog" tabIndex={-1} onClick={onClose} className="absolute inset-0 cursor-default" />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="relative flex max-h-full w-full max-w-[420px] flex-col overflow-hidden rounded-[10px] border border-border-overlay bg-popover text-foreground shadow-popover outline-none"
      >
        <div className="flex shrink-0 flex-col gap-1 p-5 pr-12">
          <h2 className="text-body font-semibold">{title}</h2>
          <p className="text-control text-pretty text-muted-foreground">
            {offered.length > 0
              ? `Your version, changed ${AgeWords.inWords(Date.now() - skill.versions[0].changedAt)}, replaces the copy in each project you pick.`
              : `${SyncWords.headline(summary)}. There's nothing to resync.`}
          </p>
        </div>
        <span className="absolute top-3 right-3">
          <IconButton label="Close dialog" onClick={onClose}>
            <X size={14} aria-hidden="true" />
          </IconButton>
        </span>
        <div className="flex min-h-0 flex-col gap-3 overflow-y-auto px-5 pb-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
          <div className="shrink-0 divide-y divide-border overflow-hidden rounded-md border border-border">
            {!started && offered.length > 0 && (
              <label className="flex cursor-pointer items-center gap-3 bg-block-header px-3 py-2">
                <Checkbox checked={chosen.length === due.length ? true : chosen.length > 0 && 'indeterminate'} onCheckedChange={handleCheckAll} aria-label="Every project that's out of sync" />
                <span className="text-small text-muted-foreground tabular-nums">
                  {chosen.length} of {offered.length} picked
                </span>
              </label>
            )}
            {offeredCopies.map((copy) => (
              <PickedProject key={copy.project.name} copy={copy} checked={checked.has(copy.project.name)} started={started} onCheckedChange={(on) => handleCheck(copy.project.name, on)} />
            ))}
            {others.map((copy) => (
              <OtherProject key={copy.project.name} copy={copy} />
            ))}
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-border p-4 pt-3">
          <button type="button" onClick={onClose} className={due.length === 0 && !summary.busy() ? DIALOG_BUTTONS.primary : DIALOG_BUTTONS.secondary}>
            {due.length === 0 || started ? 'Close' : 'Cancel'}
          </button>
          {due.length > 0 && !summary.busy() && (
            <button type="button" disabled={chosen.length === 0} onClick={handleResync} className={DIALOG_BUTTONS.primary}>
              {started && failed ? 'Try again' : chosen.length > 0 ? SyncWords.resync(chosen.length) : 'Resync'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// A project that needs nothing, or that the app can't reach (copy), on a line of its own: how its
// copy is, where the others have their checkbox, its name, and what more there is to say of it.
interface OtherProjectProps {
  copy: SkillCopy;
}

function OtherProject({ copy }: OtherProjectProps) {
  return (
    <div className="flex min-h-9 items-center gap-3 px-3 py-1.5">
      <span className="flex w-4 shrink-0 justify-center">
        <SyncIcon state={copy.state} />
      </span>
      <span className="flex min-w-0 flex-1 items-center gap-1.5">
        <span className="truncate text-control text-foreground">{copy.project.name}</span>
        <PlaceIcon host={copy.project.host} />
      </span>
      <span className="shrink-0">
        <CopyStatus copy={copy} />
      </span>
    </div>
  );
}

// A project the dialog offers (copy): its checkbox, or once the resync has started, how it went,
// its name with where it is, and how its copy is. One that was changed in the project says what
// picking it does.
interface PickedProjectProps {
  copy: SkillCopy;
  checked: boolean;
  started: boolean;
  onCheckedChange: (checked: boolean) => void;
}

function PickedProject({ copy, checked, started, onCheckedChange }: PickedProjectProps) {
  function handleCheckedChange(next: RadixCheckbox.CheckedState) {
    onCheckedChange(next === true);
  }

  return (
    <label className={`flex items-start gap-3 px-3 py-2 ${started ? '' : 'cursor-pointer'}`}>
      <span className="flex h-5 w-4 shrink-0 items-center justify-center">
        {started ? <SyncIcon state={copy.state} /> : <Checkbox checked={checked} onCheckedChange={handleCheckedChange} aria-label={`Resync ${copy.project.name}`} />}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-control font-medium text-foreground">{copy.project.name}</span>
          <PlaceIcon host={copy.project.host} />
        </span>
        <CopyStatus copy={copy} />
        {copy.state === CopyStates.EDITED && checked && <span className="text-caption text-pretty text-warning">Resync overwrites what was changed there.</span>}
      </span>
    </label>
  );
}
