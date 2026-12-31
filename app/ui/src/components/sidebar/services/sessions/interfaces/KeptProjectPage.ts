// A project's page that's open, as the page's sessionStorage keeps it through a reload (see
// KeptPage): the project's ID, and the name of the tab its page is on (see ProjectTab).
export interface KeptProjectPage {
  projectId: number;
  tab: string;
}
