import { CheckCircle } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { SettingsCardRow } from '@/components/settings-page/components/SettingsCardRow';
import { UpdateButton } from '@/components/UpdateButton';
import { AppUpdates } from '@/lib/app-updates/appUpdates';
import type { UpdateInstall } from '@/lib/bridge';
import { EarlyDevelopment } from '@/lib/early-development/earlyDevelopment';
import { RecentVersions } from './components/recent-versions/RecentVersions';

// Settings' Updates tab: the version the app runs and whether the latest is another one,
// newer or older, which the main process looks for on GitHub (see AppUpdates), or the
// version on its way to being installed, which you chose with Update or Go back. That
// version shows here with what it changed, and Update (UpdateButton), which installs it in
// place of the one running where this copy can: it downloads it, saying how much has
// come, and once it's ready, the row says so over Restart to update, or when the download
// failed, says so over Try again, with a link to download it from GitHub instead.
// Elsewhere Update opens the release on GitHub, to download the installer there. As the
// user asked, the version shows here whether or not you closed its banner (see
// UpdateBanner), so you can still find it.
// Under that, that Floqix is in early development, with Report a problem, which opens a
// new issue on GitHub with the version and operating system filled in (see
// EarlyDevelopment), as the banner that says so in an installed copy has it too, so it's
// still here once you close that banner (EarlyDevelopmentBanner). Then when the app last
// looked, or that its last look failed, with Check now, which looks again. Once the app
// has found the recent releases on GitHub, they're listed under the card, to go back to
// an earlier version (RecentVersions).
//
// Its look is the Performance page's sections': "Updates" in 14px medium, what the app
// does in 13px grey under it, then white rows on a card with 6px corners, each with its
// words on the left, 14px over 13px grey, and its button on the right, a dialog's smaller
// button, and a hairline between rows (SettingsCardRow). The list starts 32px under the card.
export function UpdatesTab() {
  const updates = AppUpdates.useAppUpdates();
  const status = updates.status();
  const checking = updates.isChecking();
  const newIssueLink = EarlyDevelopment.useNewIssueLink();
  if (!status) return null;
  const { runningVersion, found, releases, checkedAt, failed, automatic, install } = status;
  const offered = install?.release ?? found;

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
        {offered ? (
          <>
            <SettingsCardRow
              label={offeredLabel(offered.version, install)}
              detail={
                install?.state === 'ready' ? (
                  `Restart Floqix to put it in place of ${runningVersion}. Your sessions and projects stay as they are.`
                ) : install?.state === 'failed' ? (
                  <>
                    Try again, or{' '}
                    <a
                      href={offered.url}
                      className="cursor-pointer rounded-sm text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover hover:decoration-link-hover-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      download it from GitHub
                    </a>
                    .
                  </>
                ) : (
                  youHave(runningVersion, offered.publishedAt)
                )
              }
              action={<UpdateButton release={offered} label="Update" size="small" emphasis="primary" />}
            />
            {offered.changes.length > 0 && (
              <SettingsCardRow
                divided
                label="What's new"
                detail={
                  <ul className="mt-1 flex list-disc flex-col gap-0.5 pl-4">
                    {offered.changes.map((change, index) => (
                      <li key={`${index}:${change}`}>{change}</li>
                    ))}
                  </ul>
                }
              />
            )}
          </>
        ) : checkedAt ? (
          <SettingsCardRow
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
          <SettingsCardRow label={`Floqix ${runningVersion}`} detail="The version you have." />
        )}
        <SettingsCardRow
          divided
          label="Early development"
          detail="Floqix is still being built."
          action={
            newIssueLink ? (
              <a href={newIssueLink} className={DIALOG_BUTTONS_SMALL.secondary}>
                Report a problem
              </a>
            ) : undefined
          }
        />
        <SettingsCardRow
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
      {releases.length > 0 && (
        <div className="mt-5">
          <RecentVersions releases={releases} running={runningVersion} installing={install?.release.version ?? null} />
        </div>
      )}
    </section>
  );
}

// What the card's first row says of the version it offers (version), with the version on
// its way to being installed (install), or null for none: that it's available, that it's
// ready to install, or that it couldn't be downloaded.
function offeredLabel(version: string, install: UpdateInstall | null) {
  if (install?.state === 'ready') return `Floqix ${version} is ready to install`;
  if (install?.state === 'failed') return `Couldn't download Floqix ${version}`;
  return `Floqix ${version} is available`;
}

// The line under the version found: the version you have (running), and the day the one
// found was released (publishedAt), when GitHub said.
function youHave(running: string, publishedAt: string) {
  const published = new Date(publishedAt);
  if (Number.isNaN(published.getTime())) return `You have ${running}.`;
  const day = published.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  return `You have ${running}. This version was released on ${day}.`;
}

// When the app last looked (at, in ms since 1970): "at 2:05 PM" today, or "on 18 December
// at 2:05 PM" before today.
function lastLookWhen(at: number) {
  const date = new Date(at);
  const time = date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  if (date.toDateString() === new Date().toDateString()) return `at ${time}`;
  return `on ${date.toLocaleDateString(undefined, { day: 'numeric', month: 'long' })} at ${time}`;
}
