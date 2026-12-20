import type { ReactNode } from 'react';
import { ArrowUpCircle, DangerTriangle, X } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';

// The banner at the top of a demo's centre panel, as UpdateBanner draws it: what it says
// (message), such as "Floqix 1.4.1 is available.", then its links and buttons
// (children), and a ✕ (onDismiss) whose tooltip says what closing it does
// (dismissTooltip). With problem, it says the version running has one.
//
// Its look is UpdateBanner's: a white card 12px down, 44px tall, with the hairline edge,
// 10px corners and the small raised button's line under it, fading in over 200ms. In
// it, 12px in, a 16px icon, the accent blue's arrow up for a newer version or, for a
// problem, the triangle in the orange of what needs a look, then the words in 13px
// near-black.
interface DemoBannerProps {
  message: string;
  problem?: boolean;
  dismissTooltip: string;
  onDismiss: () => void;
  children: ReactNode;
}

export function DemoBanner({ message, problem = false, dismissTooltip, onDismiss, children }: DemoBannerProps) {
  function handleDismiss() {
    onDismiss();
  }

  return (
    <div className="shrink-0 px-4 pt-3">
      <div
        role="status"
        className="mx-auto flex h-11 w-full max-w-[540px] animate-in items-center gap-2.5 rounded-[10px] border border-border bg-card pr-2 pl-3 shadow-elevation-sm duration-200 fade-in-0 motion-reduce:animate-none"
      >
        <span className={`flex ${problem ? 'text-warning' : 'text-accent-blue'}`}>
          {problem ? <DangerTriangle size={16} aria-hidden="true" /> : <ArrowUpCircle size={16} aria-hidden="true" />}
        </span>
        <p className="min-w-0 flex-1 truncate text-control text-foreground">{message}</p>
        {children}
        <IconButton label="Close" tooltip={dismissTooltip} onClick={handleDismiss}>
          <X size={14} aria-hidden="true" />
        </IconButton>
      </div>
    </div>
  );
}
