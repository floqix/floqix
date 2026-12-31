// A tab of a project's page (see ProjectPageTabs, which has one of each). Its name is how the
// page's sessionStorage keeps it through a reload (see KeptPage).
export abstract class ProjectTab {
  abstract readonly name: string;
}
