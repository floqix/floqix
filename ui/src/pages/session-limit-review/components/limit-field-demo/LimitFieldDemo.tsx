import { SettingsDialogDemo } from '@/pages/session-limit-review/components/settings-dialog-demo/SettingsDialogDemo';
import { LimitField } from './components/LimitField';

// Option D: one number field, which says Unlimited while it's empty.
export function LimitFieldDemo() {
  return <SettingsDialogDemo hint="Click Unlimited, type a number, then press Save. Then open it again and empty it." Control={LimitField} />;
}
