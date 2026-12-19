import { CheckCircle } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { MonitorRow } from '@/components/performance-monitor/components/MonitorRow';
import { MonitorSection } from '@/components/performance-monitor/components/MonitorSection';
import { SettingsSimulation } from '../lib/settingsSimulation';

// The Updates tab, the same in every option: the version the app runs and whether a
// newer one waits, with Update, which in the app opens the release on GitHub, and what
// the newer one changed; and when the app last checked, with Check now. A newer version
// shows here whether or not you closed its banner. It's drawn as the Performance page's
// sections are (MonitorSection and MonitorRow): a 14px medium title, 13px grey under it,
// and white rows on a card.
interface UpdatesTabProps {
  upToDate: boolean;
  checking: boolean;
  checkedJustNow: boolean;
  updateClicked: boolean;
  onCheck: () => void;
  onUpdate: () => void;
}

export function UpdatesTab({ upToDate, checking, checkedJustNow, updateClicked, onCheck, onUpdate }: UpdatesTabProps) {
  function handleCheck() {
    onCheck();
  }

  function handleUpdate() {
    onUpdate();
  }

  const checked = checking ? 'Checking for updates…' : checkedJustNow ? 'Last checked just now.' : 'Last checked 2 minutes ago.';

  return (
    <MonitorSection
      title="Updates"
      description="Floqix looks on GitHub for a newer version as it starts, and every four hours after."
      card
    >
      {upToDate ? (
        <MonitorRow
          label={
            <span className="flex items-center gap-1.5">
              <span className="flex text-success">
                <CheckCircle size={14} aria-hidden="true" />
              </span>
              Floqix {SettingsSimulation.LATEST} is up to date
            </span>
          }
          detail="You have the latest version."
        />
      ) : (
        <>
          <MonitorRow
            label={`Floqix ${SettingsSimulation.LATEST} is available`}
            detail={
              updateClicked
                ? 'In the app, Update opens the release on GitHub, to download the installer there.'
                : `You have ${SettingsSimulation.RUNNING}. This version came out on 18 December 2026.`
            }
          >
            <button type="button" onClick={handleUpdate} className={DIALOG_BUTTONS_SMALL.primary}>
              Update
            </button>
          </MonitorRow>
          <MonitorRow
            label="What's new"
            detail={
              <ul className="mt-1 flex list-disc flex-col gap-0.5 pl-4">
                {SettingsSimulation.CHANGES.map((change) => (
                  <li key={change}>{change}</li>
                ))}
              </ul>
            }
          />
        </>
      )}
      <MonitorRow label="Check for updates" detail={checked}>
        <button type="button" disabled={checking} onClick={handleCheck} className={DIALOG_BUTTONS_SMALL.secondary}>
          {checking ? 'Checking' : 'Check now'}
        </button>
      </MonitorRow>
    </MonitorSection>
  );
}
