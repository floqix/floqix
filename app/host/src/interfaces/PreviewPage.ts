// A page Claude made on the host for you to look at, as its file holds it now: the page's HTML
// (html); or why it can't be shown (unavailable): there's no such file (not-found), the file
// isn't a page, one whose name ends in .html or .htm (not-a-page), or it's bigger than the app
// shows (too-big). It has one or the other.
export interface PreviewPage {
  html?: string;
  unavailable?: string;
}
