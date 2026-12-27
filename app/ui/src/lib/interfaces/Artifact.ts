// Something Claude made in a chat, an artifact, which it reports for the chat's side panel
// to show (see ReportArtifactTool in src/lib/app-mcp-server/): which kind it is (kind):
// a commit ('commit', a CommitArtifact), a pull request ('pull_request', a
// PullRequestArtifact), or a preview, a page it made for you to look at ('preview', a
// PreviewArtifact); and when Claude said, its title. Each is told apart from the rest by
// its hash, its URL or its file, so a second report of the same one updates it.
export interface Artifact {
  kind: string;
  title?: string;
}
