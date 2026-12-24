import { SettingsDialogDemo } from '@/pages/session-limit-review/components/settings-dialog-demo/SettingsDialogDemo';
import { LimitRadioGroup } from './components/LimitRadioGroup';

// Option C: two radio buttons, Unlimited and At most, with the number field beside At most.
export function LimitRadioGroupDemo() {
  return <SettingsDialogDemo hint="Click the grey 3, type a number, then press Save." Control={LimitRadioGroup} />;
}
