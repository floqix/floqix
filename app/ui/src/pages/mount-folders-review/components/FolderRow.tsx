import { useEffect, useId, useRef, type ChangeEvent } from 'react';
import { DangerTriangle, X } from '@mynaui/icons-react';
import { Checkbox } from '@/components/common/Checkbox';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { IconButton } from '@/components/common/IconButton';
import { FormStyles } from '@/components/common/lib/formStyles';
import { HomeWarning } from './HomeWarning';
import type { DemoContainer } from '../lib/demo-container/demoContainer';
import type { FolderMount } from '../lib/folder-mounts/folderMount';

// A folder to mount (mount), one of those chosen for the demo's container: its absolute path on the
// container's machine, which Browse… picks on your local machine, and the ✕ that removes it
// (onRemove); and under that, where Claude finds it in the container, and whether Claude can only
// read it. What's wrong with either path goes under its field, in red, and what Claude
// can't do with it, or what you may not mean it to read, in amber. Its number (number) tells it from the others for a screen reader.
//
// On a remote host, a folder comes as an empty field, which takes the focus.
interface FolderRowProps {
  container: DemoContainer;
  mount: FolderMount;
  number: number;
  onRemove: () => void;
}

export function FolderRow({ container, mount, number, onRemove }: FolderRowProps) {
  const id = useId();
  const sourceRef = useRef<HTMLInputElement>(null);
  const { folders, machine } = container;
  const sourceProblem = folders.sourceProblem(mount);
  const targetProblem = folders.targetProblem(mount);
  const warning = warningAbout(container, mount);

  useEffect(() => {
    if (mount.source === '') sourceRef.current?.focus({ preventScroll: true });
  }, []);

  function handleSourceChange(event: ChangeEvent<HTMLInputElement>) {
    folders.type(mount.withSource(event.target.value));
  }

  function handleTargetChange(event: ChangeEvent<HTMLInputElement>) {
    folders.type(mount.withTarget(event.target.value));
  }

  function handleReadOnlyChange(readOnly: boolean) {
    folders.change(mount.withReadOnly(readOnly));
  }

  function handleBrowse() {
    folders.browse(mount);
  }

  function handleRemove() {
    onRemove();
  }

  return (
    <div role="group" aria-label={`Folder ${number}`} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <input
          ref={sourceRef}
          value={mount.source}
          onChange={handleSourceChange}
          autoComplete="off"
          spellCheck={false}
          placeholder={machine.example}
          aria-label={`Folder ${number} on ${machine.name}`}
          aria-invalid={sourceProblem ? true : undefined}
          aria-describedby={sourceProblem ? `${id}-source` : undefined}
          className={FormStyles.FIELD}
        />
        {machine.isLocal && (
          <button type="button" onClick={handleBrowse} className={DIALOG_BUTTONS.secondary}>
            Browse…
          </button>
        )}
        <span className="flex items-center">
          <IconButton label={`Remove folder ${number}`} tooltip="Remove" onClick={handleRemove}>
            <X size={16} aria-hidden="true" />
          </IconButton>
        </span>
      </div>
      {sourceProblem && (
        <p id={`${id}-source`} className={FormStyles.PROBLEM}>
          {sourceProblem}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <label className="flex min-w-0 flex-1 basis-[220px] items-center gap-2 text-small text-muted-foreground">
          <span className="shrink-0">In the container</span>
          <input
            value={mount.target()}
            onChange={handleTargetChange}
            autoComplete="off"
            spellCheck={false}
            placeholder="/workspace/code"
            aria-invalid={targetProblem ? true : undefined}
            aria-describedby={targetProblem ? `${id}-target` : undefined}
            className={FormStyles.FIELD}
          />
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-control text-foreground">
          <Checkbox checked={mount.readOnly} onCheckedChange={(checked) => handleReadOnlyChange(checked === true)} />
          Read-only
        </label>
      </div>
      {targetProblem && (
        <p id={`${id}-target`} className={FormStyles.PROBLEM}>
          {targetProblem}
        </p>
      )}
      {folders.isHome(mount) && <HomeWarning container={container} mount={mount} />}
      {warning && (
        <p className="flex items-start gap-2 text-small-relaxed text-foreground">
          <DangerTriangle size={14} aria-hidden="true" className="mt-[3px] shrink-0 text-caution" />
          {warning}
        </p>
      )}
    </div>
  );
}

// What Claude can't do with mount in container, or nothing.
function warningAbout(container: DemoContainer, mount: FolderMount) {
  if (container.cannotChange(mount)) {
    return `Claude can read this folder but can't change it, as it belongs to another user on ${container.machine.address}. Give the user with ID 1000 write access to it there, or make it read-only here.`;
  }
  return undefined;
}
