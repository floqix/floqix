import { useId, type FormEvent } from 'react';
import { ChevronDown, Monitor, Servers } from '@mynaui/icons-react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { PanelFrame } from './PanelFrame';

// As in the New project popup (NewProjectDialog). Kept whole for Tailwind to find.
const FIELD =
  'h-8 w-full min-w-0 rounded-md border border-transparent bg-field px-3 py-1 text-label text-foreground outline-none placeholder:text-muted-foreground aria-invalid:border-destructive';
const LABEL = 'text-control font-semibold text-foreground';
const HINT = 'text-small-relaxed text-muted-foreground';

// The New project popup (NewProjectDialog) drawn in a demo's window: the Machine row, the
// name and the folder, with Cancel and Create project. It's as it looks under Add a host,
// empty, on this computer; or, with host, as it opens from the host's row in the sidebar
// once the host is added: titled New project on the host, with the host picked, and the
// cursor in its name. Here, Create project closes it as Cancel does (onClose), as the
// demos make no projects. closing and onClosed are PanelFrame's.
interface NewProjectPanelProps {
  host?: string;
  closing?: boolean;
  onClose: () => void;
  onClosed?: () => void;
}

export function NewProjectPanel({ host, closing = false, onClose, onClosed }: NewProjectPanelProps) {
  const machineId = useId();
  const nameId = useId();
  const folderId = useId();
  const Icon = host ? Servers : Monitor;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onClose();
  }

  function handleCancel() {
    onClose();
  }

  return (
    <PanelFrame
      title={host ? `New project on ${host}` : 'New project'}
      description={host ? `Its sessions run on ${host}, in its folder there.` : 'Its sessions work in its folder, as if Claude Code were started there.'}
      closing={closing}
      onClose={onClose}
      onClosed={onClosed}
    >
      <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-col">
        <div className="flex min-h-0 flex-col gap-5 overflow-y-auto px-5 pt-1 pb-2">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor={machineId} className={LABEL}>
              Machine
            </label>
            <button id={machineId} type="button" className={`${DIALOG_BUTTONS.secondary} max-w-[65%]`}>
              <Icon size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
              <span className="min-w-0 truncate">{host ?? 'This computer'}</span>
              <ChevronDown size={16} aria-hidden="true" className="shrink-0 opacity-50" />
            </button>
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor={nameId} className={LABEL}>
              Name
            </label>
            <input id={nameId} autoFocus={host !== undefined} autoComplete="off" spellCheck={false} placeholder="My project" className={FIELD} />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor={folderId} className={LABEL}>
              Folder
            </label>
            <div className="flex gap-2">
              <input
                id={folderId}
                autoComplete="off"
                spellCheck={false}
                placeholder={host ? '/workspace/my-project' : '/Users/you/code/my-project'}
                aria-describedby={`${folderId}-note`}
                className={FIELD}
              />
              {!host && (
                <button type="button" className={DIALOG_BUTTONS.secondary}>
                  Browse…
                </button>
              )}
            </div>
            <p id={`${folderId}-note`} className={HINT}>
              {host ? `Its full path on ${host}, in the container.` : 'A folder that is already there, such as a repository you work in.'}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-3">
          <button type="button" onClick={handleCancel} className={DIALOG_BUTTONS.secondary}>
            Cancel
          </button>
          <button type="submit" className={DIALOG_BUTTONS.primary}>
            Create project
          </button>
        </div>
      </form>
    </PanelFrame>
  );
}
