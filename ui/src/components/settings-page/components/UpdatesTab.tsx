import type { ReactNode } from 'react';
import { CheckCircle } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { AppUpdates } from '@/lib/appUpdates';
import { EarlyDevelopment } from '@/lib/earlyDevelopment';

// Settings' Updates tab: the version the app runs and whether the latest is another one,
// newer or older, which the main process looks for on GitHub (see AppUpdates). That
// version shows here with Update, which opens its release on GitHub to download the
// installer there, as the app doesn't install it itself yet, and what it changed; as the
// user asked, it shows here whether or not you closed its banner (see UpdateBanner), so
// you can still find it.
// Under that, that Floqix is in early development, with Report a problem, which opens a
// new issue on GitHub with the version and system filled in (see EarlyDevelopment), as
// the banner that says so in an installed copy has it too, so it's still here once you
// close that banner (EarlyDevelopmentBanner). Then when the app last looked, or that its
// last look failed, with Check now, which looks again.
//
// Its look is the Performance page's sections': "Updates" in 14px medium, what the app
// does in 13px grey under it, then white rows on a card with 6px corners, each with its
// words on the left, 14px over 13px grey, and its button on the right, a popup's smaller
// button, and a hairline between rows.
export function UpdatesTab() {
  const updates = AppUpdates.useAppUpdates();
  const status = updates.status();
  const checking = updates.isChecking();
  const newIssueLink = EarlyDevelopment.useNewIssueLink();
  if (!status) return null;
  const { runningVersion, found, checkedAt, failed, automatic } = status;

  function handleCheck() {
    updates.check();
  }

  const lastLook = checking
    ? 'Checking for updates…'
    : failed
      ? "Couldn't reach GitHub. Check your connection, then try again."
      : checkedAt
        ? `Last checked ${lastLookWhen(checkedAt)}.`
        : 'Not checked yet.';

  return (
    <section aria-label="Updates" className="flex flex-col gap-3">
      <div className="flex flex-col gap-1 px-4">
        <h2 className="text-label font-medium text-foreground">Updates</h2>
        <p className="text-control text-pretty text-muted-foreground">
          Floqix looks on GitHub for a newer version a little after it starts, and every four hours after.
          {automatic ? '' : ' A copy run from source, as this one is, looks only when you ask.'}
        </p>
      </div>
      <div className="flex flex-col overflow-hidden rounded-md bg-card py-1">
        {found ? (
          <>
            <UpdateRow
              label={`Floqix ${found.version} is available`}
              detail={youHave(runningVersion, found.publishedAt)}
              action={
                <a href={found.url} className={DIALOG_BUTTONS_SMALL.primary}>
                  Update
                </a>
              }
            />
            {found.changes.length > 0 && (
              <UpdateRow
                divided
                label="What's new"
                detail={
                  <ul className="mt-1 flex list-disc flex-col gap-0.5 pl-4">
                    {found.changes.map((change, index) => (
                      <li key={`${index}:${change}`}>{change}</li>
                    ))}
                  </ul>
                }
              />
            )}
          </>
        ) : checkedAt ? (
          <UpdateRow
            label={
              <span className="flex items-center gap-1.5">
                <span className="flex text-success">
                  <CheckCircle size={14} aria-hidden="true" />
                </span>
                Floqix {runningVersion} is up to date
              </span>
            }
            detail="You have the latest version."
          />
        ) : (
          <UpdateRow label={`Floqix ${runningVersion}`} detail="The version you have." />
        )}
        <UpdateRow
          divided
          label="Early development"
          detail="Expect bugs, and changes between versions."
          action={
            newIssueLink ? (
              <a href={newIssueLink} className={DIALOG_BUTTONS_SMALL.secondary}>
                Report a problem
              </a>
            ) : undefined
          }
        />
        <UpdateRow
          divided
          label="Check for updates"
          detail={lastLook}
          action={
            <button type="button" disabled={checking} onClick={handleCheck} className={DIALOG_BUTTONS_SMALL.secondary}>
              {checking ? 'Checking' : 'Check now'}
            </button>
          }
        />
      </div>
    </section>
  );
}

// The line under the version found: the version you have (running), and the day the one
// found came out (publishedAt), when GitHub said.
function youHave(running: string, publishedAt: string) {
  const published = new Date(publishedAt);
  if (Number.isNaN(published.getTime())) return `You have ${running}.`;
  const day = published.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  return `You have ${running}. This version came out on ${day}.`;
}

// When the app last looked (at, in ms since 1970): "at 2:05 PM" today, or "on 18 December
// at 2:05 PM" before today.
function lastLookWhen(at: number) {
  const date = new Date(at);
  const time = date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  if (date.toDateString() === new Date().toDateString()) return `at ${time}`;
  return `on ${date.toLocaleDateString(undefined, { day: 'numeric', month: 'long' })} at ${time}`;
}

// A row of the tab's card: its words (label, and detail in grey under it) on the left
// and its button (action) on the right, 16px in at the sides and 10px from top and
// bottom, with the hairline over it when it follows another row (divided).
interface UpdateRowProps {
  label: ReactNode;
  detail: ReactNode;
  action?: ReactNode;
  divided?: boolean;
}

function UpdateRow({ label, detail, action, divided = false }: UpdateRowProps) {
  return (
    <div className={`flex items-center justify-between gap-4 px-4 py-2.5 ${divided ? 'border-t border-border' : ''}`}>
      <div className="min-w-0 flex-1">
        <div className="text-label text-foreground">{label}</div>
        <div className="mt-0.5 text-control text-pretty text-muted-foreground">{detail}</div>
      </div>
      {action && <div className="flex shrink-0 items-center">{action}</div>}
    </div>
  );
}
