import { PlanLimitWords } from '@/lib/planLimitWords';
import { AccountUsage } from '@/services/account-usage/accountUsage';
import { LimitRow } from './components/LimitRow';
import { EachMinute } from './lib/eachMinute';
import { UsageOutlook } from './lib/usageOutlook';

// Where your plan's usage page is on claude.ai, with its usage credits and resets.
const CLAUDE_AI_USAGE = 'https://claude.ai/settings/usage';

// Settings' Usage tab: how much of your Claude plan is used, as claude last reported it
// in any chat (see AccountUsage), kept up to date by the minute as its limits count down
// to their resets (EachMinute). What the figures cover; then how the use is going, in a
// sentence (UsageOutlook), as claude.ai's usage page opens; each limit claude reported,
// on a card (LimitRow); and when claude reported them, with a link to claude.ai's usage
// page, where usage credits and resets are. Until an answer has brought a reading, it
// says so.
//
// Its look is the Updates tab's (see UpdatesTab): "Usage" in 14px medium, what it shows
// in 13px grey under it, the sentence in 14px medium near-black, then the limits as white
// rows on a card with 6px corners, with a hairline between rows, and under the card when
// the figures were read, in 13px grey.
export function UsageTab() {
  const usage = AccountUsage.usePlanUsage();
  const now = EachMinute.useEachMinute();
  const outlook = usage ? UsageOutlook.of(usage, now) : undefined;

  return (
    <section aria-label="Usage" className="flex flex-col gap-3">
      <div className="flex flex-col gap-1 px-4">
        <h2 className="text-label font-medium text-foreground">Usage</h2>
        <p className="text-control text-pretty text-muted-foreground">
          How much of your Claude plan is used, as Claude reported it in its latest answer. The limits are shared with
          claude.ai and Claude's apps, on every device signed in to your account.
        </p>
      </div>
      {usage ? (
        <>
          {outlook && <p className="px-4 text-label font-medium text-foreground">{outlook}</p>}
          <div className="flex flex-col overflow-hidden rounded-md bg-card py-1">
            {usage.limits.map((limit, index) => (
              <LimitRow key={limit.window} limit={limit} now={now} divided={index > 0} />
            ))}
          </div>
          <p className="px-4 text-control text-pretty text-muted-foreground">
            Last updated {PlanLimitWords.when(usage.readAt, now)}. Usage credits and resets are on{' '}
            <a
              href={CLAUDE_AI_USAGE}
              className="rounded-sm text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover hover:decoration-link-hover-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              claude.ai
            </a>
            .
          </p>
        </>
      ) : (
        <div className="rounded-md bg-card px-4 py-2.5">
          <p className="text-label text-foreground">No reading yet</p>
          <p className="mt-0.5 text-control text-pretty text-muted-foreground">
            Claude reports how much of your plan is used as it answers, in any session. Signed in with an API key, it has
            no plan limits to report.
          </p>
        </div>
      )}
    </section>
  );
}
