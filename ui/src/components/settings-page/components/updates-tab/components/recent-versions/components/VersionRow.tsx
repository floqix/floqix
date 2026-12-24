import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { SettingsCardRow } from '@/components/settings-page/components/SettingsCardRow';
import { UpdateButton } from '@/components/UpdateButton';
import type { AppRelease } from '@/lib/bridge';

// A recent version's row in the Updates tab's list (release): "Floqix 1.3.0", with "You
// have this" after it while the app runs it (mine), or "Skipped" while the update banner
// stays closed for it (skipped); the day it was released, when GitHub says, and What's
// new, which shows what it changed (onNotes); and on the right, for a version older than
// the one running (older), Go back, which asks first (onGoBack), or for a newer one,
// Update (UpdateButton), which installs it in place of the one running where this copy
// can, and opens its release on GitHub otherwise. While the version is on its way to
// being installed (installing), its button says how far that has come, whether it's older
// or newer, as Update does.
//
// Its look is the Updates card's row (SettingsCardRow): the version in 14px with its
// label in 12px grey after it, the day in 13px grey with What's new as a link, and a
// dialog's smaller grey button.
interface VersionRowProps {
  release: AppRelease;
  divided: boolean;
  mine: boolean;
  skipped: boolean;
  older: boolean;
  installing: boolean;
  onNotes: (release: AppRelease) => void;
  onGoBack: (release: AppRelease) => void;
}

export function VersionRow({ release, divided, mine, skipped, older, installing, onNotes, onGoBack }: VersionRowProps) {
  function handleNotes() {
    onNotes(release);
  }

  function handleGoBack() {
    onGoBack(release);
  }

  const label = mine ? 'You have this' : skipped ? 'Skipped' : null;
  const day = releaseDay(release.publishedAt);

  return (
    <SettingsCardRow
      divided={divided}
      label={
        <span className="flex flex-wrap items-baseline gap-x-2">
          Floqix {release.version}
          {label && <span className="text-small text-muted-foreground">{label}</span>}
        </span>
      }
      detail={
        <span className="flex flex-wrap items-baseline gap-x-2">
          {day && <span>Released on {day}.</span>}
          <button
            type="button"
            onClick={handleNotes}
            className="cursor-pointer rounded-sm whitespace-nowrap text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover hover:decoration-link-hover-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            What's new
          </button>
        </span>
      }
      action={
        mine ? undefined : older && !installing ? (
          <button type="button" onClick={handleGoBack} className={DIALOG_BUTTONS_SMALL.secondary}>
            Go back
          </button>
        ) : (
          <UpdateButton release={release} label={older ? 'Go back' : 'Update'} size="small" emphasis="secondary" />
        )
      }
    />
  );
}

// The day a version was released (publishedAt), such as "December 20, 2026" in US
// English, or null when GitHub didn't say.
function releaseDay(publishedAt: string) {
  const published = new Date(publishedAt);
  if (Number.isNaN(published.getTime())) return null;
  return published.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
}
