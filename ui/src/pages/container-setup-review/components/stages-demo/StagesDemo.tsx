import { PopupDemo } from '@/pages/container-setup-review/components/PopupDemo';
import { StagesPopup } from './components/stages-popup/StagesPopup';

// Option B's demo: adding a container one step at a time, each on a page of its own.
export function StagesDemo() {
  return <PopupDemo Popup={StagesPopup} />;
}
