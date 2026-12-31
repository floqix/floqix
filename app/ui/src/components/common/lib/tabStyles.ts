// How the app's tabs across the top look, for Radix's Tabs: the Performance page's
// (PerformanceMonitor), the Skills page's (SkillsPageTabs), those of the page that a skill,
// an MCP server or a plugin on it opens (CustomizationPage), and a project's page's
// (ProjectPage). Tailwind only finds class names written out in full, so keep them whole.
// The list takes LIST, with its own place, width and columns, such as mx-5 and grid-cols-2,
// and each tab takes TAB.
export class TabStyles {
  // The list: a grey track with 8px corners, its tabs in a grid, 2px apart and 2px in.
  static readonly LIST = 'grid gap-0.5 rounded-lg bg-secondary p-0.5';

  // A tab: 28px tall, 13px medium text, grey and darkening as you point at it, until it's
  // the one open, which is white, with a 1px shadow under it and near-black text. Changes
  // ease over 150ms. Keyboard focus shows the app's grey outline 2px out.
  static readonly TAB =
    'h-7 cursor-pointer rounded-md text-control font-medium outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-elevation-sm data-[state=inactive]:text-muted-foreground data-[state=inactive]:hover:text-foreground';
}
