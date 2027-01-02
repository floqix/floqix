// The files a test puts in the project folder that a mock claude is started in (see
// claudeCustomizations.main.test.ts), the text of each by its path in the folder, with
// slashes.
export interface ProjectFiles {
  [path: string]: string;
}
