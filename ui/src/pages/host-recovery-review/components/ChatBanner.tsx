import type { ReactNode } from 'react';
import { CheckCircle, DangerCircle, Hand, Spinner, WifiOff } from '@mynaui/icons-react';
import { LoopAnimation } from '@/lib/loopAnimation';

// What a banner says: that the host is offline; that it waits on you; that something failed;
// that the app is seeing to it; or that Claude works there again.
export type BannerTone = 'offline' | 'needs' | 'failed' | 'busy' | 'done';

const WORDS: Record<BannerTone, string> = {
  offline: 'text-warning',
  needs: 'text-needs-input',
  failed: 'text-destructive',
  busy: 'text-foreground',
  done: 'text-foreground',
};

// The banner across the top of a chat on the host that failed, drawn as the app's own for an
// offline host is (see HostOfflineBanner): an icon and what's wrong (words) in the colour of its
// tone, then in grey what to do about it (note), and at its end, or under them where there's no
// room, what puts it right (children). A screen reader hears it each time it changes.
interface ChatBannerProps {
  tone: BannerTone;
  words: string;
  note?: string;
  children?: ReactNode;
}

export function ChatBanner({ tone, words, note, children }: ChatBannerProps) {
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-border bg-card px-4 py-2 text-small">
      <div role="status" className="flex min-w-0 flex-1 basis-72 items-start gap-1.5">
        <span className={`flex h-lh shrink-0 items-center ${WORDS[tone]}`}>
          <BannerIcon tone={tone} />
        </span>
        <p className="min-w-0 text-muted-foreground wrap-anywhere">
          <span className={WORDS[tone]}>{words}</span>
          {note !== undefined && ` ${note}`}
        </p>
      </div>
      {children && <div className="flex min-w-0 flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

interface BannerIconProps {
  tone: BannerTone;
}

function BannerIcon({ tone }: BannerIconProps) {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();

  if (tone === 'offline') return <WifiOff size={13} aria-hidden="true" />;
  if (tone === 'needs') return <Hand size={14} aria-hidden="true" />;
  if (tone === 'failed') return <DangerCircle size={14} aria-hidden="true" />;
  if (tone === 'busy') return <Spinner ref={spin} size={14} aria-hidden="true" />;
  return <CheckCircle size={14} aria-hidden="true" className="text-success" />;
}
