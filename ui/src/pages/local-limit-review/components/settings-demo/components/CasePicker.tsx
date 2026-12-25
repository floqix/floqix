import { SettingsCase } from '../../../lib/settingsCase';

// The situations a demo can show (SettingsCase.ALL), a small round-ended button each, the one
// it shows (picked) filled near-black. A click on one goes to onPick.
interface CasePickerProps {
  picked: SettingsCase;
  onPick: (settings: SettingsCase) => void;
}

export function CasePicker({ picked, onPick }: CasePickerProps) {
  return (
    <div role="group" aria-label="Situation" className="flex flex-wrap gap-1.5">
      {SettingsCase.ALL.map((settings) => (
        <button
          key={settings.label}
          type="button"
          aria-pressed={settings === picked}
          onClick={() => onPick(settings)}
          className="h-7 cursor-pointer rounded-full border border-border px-2.5 text-small text-foreground outline-none hover:bg-interactive-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
        >
          {settings.label}
        </button>
      ))}
    </div>
  );
}
