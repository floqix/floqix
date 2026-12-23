import { TabsDemo } from '@/pages/side-panel-tabs-review/components/TabsDemo';
import { SegmentedTabs } from './components/SegmentedTabs';

// Option A working: the side panel's tabs drawn as the app's tabs are (see SegmentedTabs).
export function SegmentedTabsDemo() {
  return <TabsDemo hint="Open Performance. Then try 6 tabs at 340 px." header={(tabs, open) => <SegmentedTabs tabs={tabs} open={open} />} />;
}
