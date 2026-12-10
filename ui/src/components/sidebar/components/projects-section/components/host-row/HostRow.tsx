import { useRef, useState } from 'react';
import { DangerTriangle, Folder } from '@mynaui/icons-react';
import { ConfirmDialog } from '@/components/common/dialog/ConfirmDialog';
import type { Host } from '@/lib/bridge';
import type { HostStatus } from '@/lib/hostStatuses';
import { HostMenu } from './components/HostMenu';

// The row over a host's projects in the Projects section while the app can't reach the
// host (status): the host's name, and at its end what's going on, Retry while it's
// offline, or Connecting while it tries, when the row takes no clicks. A click on it
// tries again (onRetry). Pointing at it says what being offline means. The host's
// projects stay under it as the app last had them.
//
// Its ⋯ (HostMenu) removes the host: it asks first (ConfirmDialog), saying its projects
// go too when it has any (hasProjects), then calls onRemove. Nothing on the host changes.
//
// Its look: a 36px row, 10px in, of 14px grey text that darkens as you point at it, with
// the 4% tint, a 14px warning triangle while it's offline or a folder while it connects,
// 8px before the name, and the 12px state at the row's end. The ⋯, there as the app has
// no settings to remove a host in, is a quiet 24px button 4px in from the row's end, as
// on a project's row.
interface HostRowProps {
  host: Host;
  status: Exclude<HostStatus, 'connected'>;
  hasProjects: boolean;
  onRetry: () => void;
  onRemove: () => void;
}

export function HostRow({ host, status, hasProjects, onRetry, onRemove }: HostRowProps) {
  const [confirmingRemove, setConfirmingRemove] = useState(false);
  const rowRef = useRef<HTMLButtonElement>(null);
  const offline = status === 'offline';

  function handleRetry() {
    onRetry();
  }

  function handleRemoveRequest() {
    setConfirmingRemove(true);
  }

  function handleRemoveConfirm() {
    setConfirmingRemove(false);
    onRemove();
  }

  return (
    <>
      <div
        data-host-row=""
        className="group/host relative flex h-9 w-full shrink-0 rounded-lg has-[:focus-visible]:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover"
      >
        <button
          ref={rowRef}
          type="button"
          disabled={!offline}
          aria-label={offline ? `Retry ${host.name}` : `${host.name}, connecting`}
          title={
            offline
              ? `The app can't reach ${host.name}${host.name === host.address ? '' : ` at ${host.address}`}. Showing its projects as the app last had them.`
              : undefined
          }
          onClick={handleRetry}
          className="flex h-9 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg pr-[34px] pl-2.5 text-left text-label text-muted-foreground outline-none group-hover/host:text-foreground disabled:cursor-default"
        >
          {offline ? <DangerTriangle size={14} aria-hidden="true" className="shrink-0" /> : <Folder size={14} aria-hidden="true" className="shrink-0" />}
          <span className="min-w-0 truncate">{host.name}</span>
          <span className="ml-auto shrink-0 text-small">{offline ? 'Retry' : 'Connecting'}</span>
        </button>
        <span className="absolute inset-y-0 right-1 flex items-center">
          <HostMenu name={host.name} onRemove={handleRemoveRequest} />
        </span>
      </div>
      <ConfirmDialog
        open={confirmingRemove}
        onOpenChange={setConfirmingRemove}
        title={`Remove ${host.name}?`}
        description={
          hasProjects
            ? `This forgets ${host.name} on this computer, with its projects and their sessions here. Nothing on ${host.name} changes.`
            : `This forgets ${host.name} on this computer. Nothing on ${host.name} changes.`
        }
        confirmLabel="Remove"
        onConfirm={handleRemoveConfirm}
        returnFocusTo={rowRef}
      />
    </>
  );
}
