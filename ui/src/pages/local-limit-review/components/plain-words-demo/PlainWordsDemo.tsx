import { SettingsDemo } from '../settings-demo/SettingsDemo';
import { PlainWordsSetting } from './components/PlainWordsSetting';

// Option B: what the project runs, in words, with why under it.
export function PlainWordsDemo() {
  return <SettingsDemo Setting={PlainWordsSetting} />;
}
