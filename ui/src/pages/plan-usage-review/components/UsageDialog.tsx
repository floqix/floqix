import { useState } from 'react';
import { DIALOG_BUTTONS_SMALL, Dialog } from '@/components/common/dialog/Dialog';
import type { PlanLimit } from '../lib/PlanLimit';
import { UsageList } from './UsageList';

// The details of the account's plan usage at a moment (limits), in the app's popup
// (Dialog), open while open is set and closed through onOpenChange. It's titled "Plan
// usage", with what the figures cover under the title: they're shared with claude.ai and
// Claude's apps on every computer signed in to the account, so they move even while
// Floqix is idle. Then how the week is going (outlook), in 14px medium near-black, as
// claude.ai's usage page opens; every limit (UsageList); what the ticks on the bars mean;
// and at the foot when the figures were read, with a link to claude.ai's own usage page,
// where usage credits and resets are, and Refresh, a page's smaller grey button. In the
// review, Refresh only says the figures were just read.
interface UsageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  limits: PlanLimit[];
  outlook: string;
}

export function UsageDialog({ open, onOpenChange, limits, outlook }: UsageDialogProps) {
  const [refreshed, setRefreshed] = useState(false);

  function handleRefresh() {
    setRefreshed(true);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Plan usage"
      description="Shared with claude.ai and Claude's apps, on every computer signed in to this account."
    >
      <div className="flex flex-col gap-4 px-5 pt-1 pb-3">
        <p className="text-body font-medium text-foreground">{outlook}</p>
        <UsageList limits={limits} />
        <p className="text-small text-muted-foreground">
          The tick on each bar marks how much of its window has passed, so a bar past its tick is ahead of an even pace.
        </p>
      </div>
      <div className="flex items-center gap-3 px-5 pt-1 pb-4">
        <p className="min-w-0 flex-1 text-small text-muted-foreground">
          {refreshed ? 'Updated just now' : 'Updated 2 min ago'} ·{' '}
          <a
            href="https://claude.ai/settings/usage"
            className="text-link underline decoration-link-underline underline-offset-2 hover:text-link-hover hover:decoration-link-hover-underline"
          >
            Usage credits on claude.ai
          </a>
        </p>
        <button type="button" onClick={handleRefresh} className={DIALOG_BUTTONS_SMALL.secondary}>
          Refresh
        </button>
      </div>
    </Dialog>
  );
}
