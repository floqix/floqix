import { Refresh, WifiOff } from '@mynaui/icons-react';
import type { Host, HostStatus } from '@/lib/bridge';

// The small grey button: 28px tall, 10px in at the sides, 12px text, with the popup
// buttons' fill, edge and shading (see Dialog). Kept whole for Tailwind to find.
const SMALL_BUTTON =
  'inline-flex h-7 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-button-edge bg-button bg-clip-padding px-2.5 text-small font-normal whitespace-nowrap text-on-light shadow-control outline-none [--button-color:var(--color-secondary)] transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] select-none hover:bg-button-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-button-active disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none';

// The strip across the top of a chat whose session runs on a host the app can't reach
// (host, while status says so): "build-box is offline", then, once the chat has a
// conversation (saved), that what's below is the copy the app saved, and Retry, which
// tries to reach the host again (onRetry) and says Connecting while it does. Pointing at
// the name says more. For a Linux host that was added before the app could set one up, which
// it has no way to reach (see Host), it says that it hasn't been set up, and to add it again,
// in place of a Retry that would do nothing.
//
// Its look: on white, with the hairline under it, 16px in at the sides and 8px from top
// and bottom, in 12px text: a 13px wifi-off and the words in the orange of what needs a
// look (warning), then in grey what you're seeing, and the small grey Retry with its
// 14px arrow. It names the host, as the app's chat has no top bar to name it.
interface HostOfflineBannerProps {
  host: Host;
  status: Exclude<HostStatus, 'connected'>;
  saved: boolean;
  onRetry: () => void;
}

export function HostOfflineBanner({ host, status, saved, onRetry }: HostOfflineBannerProps) {
  const notSetUp = host.linux !== undefined && host.reach === undefined;
  let note = saved ? 'Showing the copy saved here' : undefined;
  if (notSetUp) note = 'Add it again from New project, at the same address';

  function handleRetry() {
    onRetry();
  }

  return (
    <div role="status" className="flex shrink-0 items-center gap-2 border-b border-border bg-card px-4 py-2 text-small">
      <span
        className="inline-flex min-w-0 shrink-0 items-center gap-1.5 text-warning"
        title={`The app can't reach ${host.name}${host.name === host.address ? '' : ` at ${host.address}`}. You can read this chat, and send once ${host.name} connects.`}
      >
        <WifiOff size={13} aria-hidden="true" className="shrink-0" />
        {notSetUp ? `${host.name} hasn't been set up` : `${host.name} is offline`}
      </span>
      {note !== undefined && <span className="min-w-0 truncate text-muted-foreground">· {note}</span>}
      {!notSetUp && (
        <button type="button" disabled={status === 'connecting'} onClick={handleRetry} className={SMALL_BUTTON}>
          {status === 'connecting' ? (
            'Connecting'
          ) : (
            <>
              <Refresh size={14} aria-hidden="true" />
              Retry
            </>
          )}
        </button>
      )}
    </div>
  );
}
