import { PopupDemo } from '@/pages/container-setup-review/components/PopupDemo';
import { ChaptersPopup } from './components/ChaptersPopup';

// Option A's demo: adding a container in three chapters, as Add a host has them.
export function ChaptersDemo() {
  return <PopupDemo Popup={ChaptersPopup} />;
}
