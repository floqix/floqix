// What PageElements does with what it finds on the page (see its PAGE_FIND): for scroll, brings it
// into view when it's out of the window or scrolled out of sight in what holds it, for revealMargin,
// when it or that much around it is out of view in what it scrolls in, and for count, says how many
// there are rather than where the first of them is.
export interface PageFindOptions {
  scroll?: boolean;
  revealMargin?: number;
  count?: boolean;
}
