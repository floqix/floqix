// A page Claude made for you to look at, a preview, as its file holds it now (see Previews
// in artifact-list's lib/previews/, and HostClient.previewPage for one on a host): the
// page's HTML (html); or why it can't be shown (unavailable), and then no HTML: there's no
// such file ('not-found'), the file isn't a page, one whose name ends in .html or .htm
// ('not-a-page'), it's bigger than the panel shows ('too-big'), the app can't reach the
// host it's on ('offline'), or that host's server is from before it could read pages
// ('outdated') (see PreviewPageProblems in artifact-list's lib/preview-page-problems/).
export interface PreviewPage {
  html?: string;
  unavailable?: string;
}
