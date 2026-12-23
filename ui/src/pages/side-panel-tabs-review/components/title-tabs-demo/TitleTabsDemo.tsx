import { TabsDemo } from '@/pages/side-panel-tabs-review/components/TabsDemo';
import { TitleTabs } from './components/TitleTabs';

// Option C working: the side panel's title as a row of its tabs' names (see TitleTabs).
export function TitleTabsDemo() {
  return <TabsDemo hint="Open Performance. Then try 6 tabs at 340 px." header={(tabs, open) => <TitleTabs tabs={tabs} open={open} />} />;
}
