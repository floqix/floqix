import { SettingsDialogDemo } from '@/pages/session-limit-review/components/settings-dialog-demo/SettingsDialogDemo';
import { UnlimitedCheckbox } from './components/UnlimitedCheckbox';

// Option A: an Unlimited checkbox, which shows the number field when you uncheck it.
export function UnlimitedCheckboxDemo() {
  return <SettingsDialogDemo hint="Uncheck Unlimited, type a number, then press Save." Control={UnlimitedCheckbox} />;
}
