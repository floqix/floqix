import { CheckCircle } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { UpdateRow } from '@/components/settings-page/components/updates-tab/components/UpdateRow';
import { TabHeading } from '@/pages/experiments-tab-review/components/TabHeading';
import { DemoStyles } from '@/pages/experiments-tab-review/lib/demoStyles';

// A still copy of Settings' Updates tab (UpdatesTab), for the demos' Settings page: its
// heading, then its card, with Floqix 1.4.0 up to date, Early development with Report a
// problem, and when it last looked, with Check now, which does nothing here. Given
// onVersionClick, as option D gives it, a click on "Floqix 1.4.0" reports through it,
// though it looks no different, and what the clicks have come to (countdown) takes the
// place of the line under it.
interface UpdatesTabCopyProps {
  countdown?: string | null;
  onVersionClick?: () => void;
}

export function UpdatesTabCopy({ countdown = null, onVersionClick }: UpdatesTabCopyProps) {
  function handleVersionClick() {
    onVersionClick?.();
  }

  return (
    <section aria-label="Updates" className="flex flex-col gap-3">
      <TabHeading title="Updates">
        Floqix looks on GitHub for a newer version a little after it starts, and every four hours after.
      </TabHeading>
      <div className="flex flex-col overflow-hidden rounded-md bg-card py-1">
        <UpdateRow
          label={
            <span className="flex items-center gap-1.5">
              <span className="flex text-success">
                <CheckCircle size={14} aria-hidden="true" />
              </span>
              <span>
                {onVersionClick ? (
                  <button
                    type="button"
                    onClick={handleVersionClick}
                    className="cursor-default rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    Floqix 1.4.0
                  </button>
                ) : (
                  'Floqix 1.4.0'
                )}{' '}
                is up to date
              </span>
            </span>
          }
          detail={countdown ?? 'You have the latest version.'}
        />
        <UpdateRow
          divided
          label="Early development"
          detail="Floqix is still being built."
          action={
            <a href={DemoStyles.NEW_ISSUE} className={DIALOG_BUTTONS_SMALL.secondary}>
              Report a problem
            </a>
          }
        />
        <UpdateRow
          divided
          label="Check for updates"
          detail="Last checked at 2:05 PM."
          action={
            <button type="button" className={DIALOG_BUTTONS_SMALL.secondary}>
              Check now
            </button>
          }
        />
      </div>
    </section>
  );
}
