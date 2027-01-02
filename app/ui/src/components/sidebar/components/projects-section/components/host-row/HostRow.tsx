import { useRef, useState, type Ref, type RefCallback } from 'react';
import { Box, DangerTriangle, Folder, Servers } from '@mynaui/icons-react';
import { RemoveHostDialog } from '@/components/RemoveHostDialog';
import type { Host } from '@/lib/bridge';
import { HostStatuses } from '@/services/hostStatuses';
import { HostMenu } from './components/HostMenu';

// The row of a host in the Projects section, over its projects. While the app can't reach
// the host (status, see HostStatuses), the row says so: the host's name, and at its end Retry while it's
// offline, or Connecting while it tries, when the row takes no clicks. A click on it
// tries again (onRetry). Pointing at it says what being offline means. The host's
// projects stay under it as the app last had them. Once the app has reached the host,
// the row is there only while it has no projects (see ProjectsSection): the host's name,
// and at its end New project, which a click opens on the host (onNewProject).
//
// A Linux host that was never set up (see HostStatuses.neverSetUp) says Not set up in
// place of Retry, as trying again would do nothing, and takes no clicks. Pointing at it
// says to add it again, which sets it up.
//
// A host just added (justAdded) lights up in the blue a session's row lights up in once
// it's renamed (renamed-glow, see SidebarTab.css): at full strength for 150ms, then
// fading out over a second, easing in and out, as the user picked in a design review,
// and then onGlowEnd. Under reduced motion it doesn't light up. ref is its button, which
// the dialogs that added the host give focus to as they close.
//
// Its ⋮ (HostMenu) removes the host: it asks first (RemoveHostDialog, which
// says its projects go too when it has any, hasProjects), then calls onRemove.
//
// Its look: a 36px row, 10px in, of 14px grey text that darkens as you point at it, with
// the 4% tint, a 14px icon 8px before the name, a warning triangle while it's offline or
// not set up, a folder while it connects, or once reached, a box for a container or
// servers for a Linux host, and the 12px state at the row's end. The ⋮, there as the app
// has no settings to remove a host in, is a quiet 24px button 4px in from the row's end, as
// on a project's row.
interface HostRowProps {
  ref?: Ref<HTMLButtonElement>;
  host: Host;
  status: string;
  hasProjects: boolean;
  justAdded?: boolean;
  onRetry: () => void;
  onNewProject: () => void;
  onRemove: () => void;
  onGlowEnd?: () => void;
}

export function HostRow({ ref, host, status, hasProjects, justAdded = false, onRetry, onNewProject, onRemove, onGlowEnd }: HostRowProps) {
  const [confirmingRemove, setConfirmingRemove] = useState(false);
  const rowRef = useRef<HTMLButtonElement>(null);
  const notSetUp = HostStatuses.neverSetUp(host);
  const offline = status === 'offline';
  const reached = status === 'connected';

  // The button is both this row's own, for the dialog that asks before removing the host
  // to hand focus back to, and ref's.
  const setButton: RefCallback<HTMLButtonElement> = (button) => {
    rowRef.current = button;
    if (typeof ref === 'function') ref(button);
    else if (ref) ref.current = button;
  };

  function handleClick() {
    if (reached) onNewProject();
    else onRetry();
  }

  function handleGlowEnd() {
    onGlowEnd?.();
  }

  function handleRemoveRequest() {
    setConfirmingRemove(true);
  }

  function handleRemoveConfirm() {
    setConfirmingRemove(false);
    onRemove();
  }

  // The host's state, as the row's end says it, as a screen reader hears the row, and as
  // pointing at it explains it.
  let state = 'Connecting';
  let label = `${host.name}, connecting`;
  const title = notSetUp
    ? `${host.name} hasn't been set up. Add it again from New project, at the same address.`
    : offline
      ? `The app can't reach ${host.name}${host.name === host.address ? '' : ` at ${host.address}`}. Showing its projects as the app last had them.`
      : undefined;
  if (notSetUp) {
    state = 'Not set up';
    label = `${host.name}, not set up`;
  } else if (offline) {
    state = 'Retry';
    label = `Retry ${host.name}`;
  } else if (reached) {
    state = 'New project';
    label = `New project on ${host.name}`;
  }

  return (
    <>
      <div
        data-host-row=""
        data-logged-as={`host ${host.id}`}
        className="group/host relative flex h-9 w-full shrink-0 rounded-lg has-[:focus-visible]:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover"
      >
        {justAdded && (
          <span
            aria-hidden="true"
            onAnimationEnd={handleGlowEnd}
            className="pointer-events-none absolute inset-0 animate-out rounded-[inherit] bg-renamed-glow fade-out-0 delay-150 duration-1000 ease-in-out fill-mode-both motion-reduce:hidden"
          />
        )}
        <button
          ref={setButton}
          type="button"
          disabled={status === 'connecting' || notSetUp}
          aria-label={label}
          title={title}
          onClick={handleClick}
          className="relative flex h-9 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg pr-[34px] pl-2.5 text-left text-label text-muted-foreground outline-none group-hover/host:text-foreground disabled:cursor-default"
        >
          {offline && <DangerTriangle size={14} aria-hidden="true" className="shrink-0" />}
          {status === 'connecting' && <Folder size={14} aria-hidden="true" className="shrink-0" />}
          {reached && !host.linux && <Box size={14} aria-hidden="true" className="shrink-0" />}
          {reached && host.linux && <Servers size={14} aria-hidden="true" className="shrink-0" />}
          <span className="min-w-0 truncate">{host.name}</span>
          <span className="ml-auto shrink-0 text-small">{state}</span>
        </button>
        <span className="absolute inset-y-0 right-1 flex items-center">
          <HostMenu name={host.name} sshHost={host.linux !== undefined} onRemove={handleRemoveRequest} />
        </span>
      </div>
      <RemoveHostDialog
        name={host.name}
        hasProjects={hasProjects}
        open={confirmingRemove}
        onOpenChange={setConfirmingRemove}
        onRemove={handleRemoveConfirm}
        returnFocusTo={rowRef}
      />
    </>
  );
}
