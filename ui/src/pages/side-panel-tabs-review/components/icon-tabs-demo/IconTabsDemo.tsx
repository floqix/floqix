import { TabsDemo } from '@/pages/side-panel-tabs-review/components/TabsDemo';
import { IconTabs } from './components/IconTabs';

// Option D working: the side panel's tabs as icons beside its button (see IconTabs).
export function IconTabsDemo() {
  return <TabsDemo hint="Point at the icons by the panel's button. Try 6 tabs at 340 px." header={(tabs, open) => <IconTabs tabs={tabs} open={open} />} />;
}
