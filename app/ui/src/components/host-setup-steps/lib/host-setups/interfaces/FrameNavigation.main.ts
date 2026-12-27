// A frame of the page going to another document, or to another place in the same one, as
// Electron says it (see SetupPage): the page's own frame, or one in it, such as a preview's
// (isMainFrame), and whether it stays in the same document (isSameDocument).
export interface FrameNavigation {
  isMainFrame: boolean;
  isSameDocument: boolean;
}
