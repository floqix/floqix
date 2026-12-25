import { SettingsDemo } from '../settings-demo/SettingsDemo';
import { GreyedOutSetting } from './components/GreyedOutSetting';

// Option A: the setting greyed out, with why under it.
export function GreyedOutDemo() {
  return <SettingsDemo Setting={GreyedOutSetting} />;
}
