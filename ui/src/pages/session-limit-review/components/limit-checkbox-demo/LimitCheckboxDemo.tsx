import { SettingsDialogDemo } from '@/pages/session-limit-review/components/settings-dialog-demo/SettingsDialogDemo';
import { LimitCheckbox } from './components/LimitCheckbox';

// Option B: a Limit checkbox, which shows the number field when you check it.
export function LimitCheckboxDemo() {
  return <SettingsDialogDemo hint="Check Limit concurrent sessions, type a number, then press Save." Control={LimitCheckbox} />;
}
