import { SettingsDemo } from '../settings-demo/SettingsDemo';
import { TooltipSetting } from './components/TooltipSetting';

// Option C: the setting greyed out, with why in a tooltip.
export function TooltipDemo() {
  return <SettingsDemo Setting={TooltipSetting} />;
}
