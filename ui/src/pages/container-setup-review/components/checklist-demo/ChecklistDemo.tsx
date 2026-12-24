import { PopupDemo } from '@/pages/container-setup-review/components/PopupDemo';
import { ChecklistPopup } from './components/checklist-popup/ChecklistPopup';

// Option C's demo: adding a container on one page, whose steps tick themselves off.
export function ChecklistDemo() {
  return <PopupDemo Popup={ChecklistPopup} />;
}
