import { InDevelopmentSettingsTab } from './inDevelopmentSettingsTab.ts';
import { ProjectAccessSettingsTab } from './projectAccessSettingsTab.ts';
import type { SettingsTab } from './settingsTab.ts';
import { UpdatesSettingsTab } from './updatesSettingsTab.ts';
import { UsageSettingsTab } from './usageSettingsTab.ts';

// The Settings page's tabs (see SettingsTab), each made once, so that the app tells which
// one is open by which it is.
export class SettingsPageTabs {
  static readonly UPDATES: SettingsTab = new UpdatesSettingsTab();
  static readonly USAGE: SettingsTab = new UsageSettingsTab();
  static readonly PROJECT_ACCESS: SettingsTab = new ProjectAccessSettingsTab();
  static readonly IN_DEVELOPMENT: SettingsTab = new InDevelopmentSettingsTab();

  private static readonly ALL = [SettingsPageTabs.UPDATES, SettingsPageTabs.USAGE, SettingsPageTabs.PROJECT_ACCESS, SettingsPageTabs.IN_DEVELOPMENT];

  // The tab named name (see SettingsTab.name), or Updates for a name that none has.
  static named(name: string) {
    return SettingsPageTabs.ALL.find((tab) => tab.name === name) ?? SettingsPageTabs.UPDATES;
  }
}
