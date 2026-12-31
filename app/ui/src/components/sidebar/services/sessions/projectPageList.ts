// The projects' pages that are open, each over what it was opened from, the last of them the one
// that shows (see Sessions), with a change made to them. Its test runs it in Node, which finds our
// files by their paths, with .ts.
import type { OpenProjectPage } from '../../../../lib/interfaces/OpenProjectPage.ts';
import type { ProjectTab } from '../../../../lib/project-tabs/projectTab.ts';

export class ProjectPageList {
  // The pages, with opened over them. A project has one page at most, so that you never go back to
  // the same one twice: one that was open already, under others, comes out from under them.
  static withOpened(pages: OpenProjectPage[], opened: OpenProjectPage) {
    return [...pages.filter(({ projectId }) => projectId !== opened.projectId), opened];
  }

  // The pages, with the one that shows on its tab tab.
  static onTab(pages: OpenProjectPage[], tab: ProjectTab) {
    return pages.map((page, index) => (index === pages.length - 1 ? { ...page, tab } : page));
  }

  // The pages, without the one that shows, which you go back from.
  static withoutLast(pages: OpenProjectPage[]) {
    return pages.slice(0, -1);
  }

  // The pages, without those of the projects whose IDs are ids, which are going. When there are
  // none, they're the same list.
  static withoutProjects(pages: OpenProjectPage[], ids: number[]) {
    const left = pages.filter(({ projectId }) => !ids.includes(projectId));
    return left.length === pages.length ? pages : left;
  }
}
