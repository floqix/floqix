import type { ReactNode } from 'react';

// The column headers of an option's table (children, each a th), over a hairline, as the Hosts
// page has them: a 36px row that stays at the page's top as the projects scroll under it. The
// last column, which every table has, holds a project's + and ⋮, and only screen readers hear its
// name.
interface ProjectsTableHeadProps {
  children: ReactNode;
}

export function ProjectsTableHead({ children }: ProjectsTableHeadProps) {
  return (
    <thead className="sticky top-0 z-10 bg-background">
      <tr className="h-9 border-b border-border">
        {children}
        <th>
          <span className="sr-only">Actions</span>
        </th>
      </tr>
    </thead>
  );
}
