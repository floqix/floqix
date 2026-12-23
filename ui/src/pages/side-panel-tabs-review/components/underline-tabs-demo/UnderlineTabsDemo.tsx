import { TabsDemo } from '@/pages/side-panel-tabs-review/components/TabsDemo';
import { UnderlineTabs } from './components/UnderlineTabs';

// Option B working: the side panel's tabs as underlined words (see UnderlineTabs).
export function UnderlineTabsDemo() {
  return <TabsDemo hint="Open Performance. Then try 6 tabs at 340 px." header={(tabs, open) => <UnderlineTabs tabs={tabs} open={open} />} />;
}
