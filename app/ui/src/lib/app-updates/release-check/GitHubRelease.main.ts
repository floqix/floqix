// A release as GitHub's REST API gives it, or one of its assets: each of its fields, by its
// name, checked before it's used, as nothing but GitHub promises their types (see
// ReleaseCheck).
export interface GitHubRelease {
  [field: string]: unknown;
}
