// A tab of the Settings page (see SettingsPageTabs, which has one of each). Its name is how
// the page's sessionStorage keeps it through a reload (see KeptPage).
export abstract class SettingsTab {
  abstract readonly name: string;
}
