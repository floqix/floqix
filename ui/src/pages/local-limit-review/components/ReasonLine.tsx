import type { SettingsCase } from '../lib/settingsCase';
import { StepLink } from './StepLink';

// Why the setting is disabled in settings, what became of a limit the project had, and what
// to do about it, with its link, in 12px grey, as the line under the app's own setting is. id
// is for the setting to name it by.
interface ReasonLineProps {
  id?: string;
  reason: string;
  settings: SettingsCase;
  onStep: () => void;
}

export function ReasonLine({ id, reason, settings, onStep }: ReasonLineProps) {
  return (
    <div className="flex flex-col items-start gap-1 text-small-relaxed text-muted-foreground">
      <p id={id}>
        {reason} {settings.formerLimitNote()}
      </p>
      <p>
        {settings.step} <StepLink action={settings.action} onStep={onStep} />
      </p>
    </div>
  );
}
