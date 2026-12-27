// The files a test puts in a mock claude's project (see mockProject.main.test.ts), the text
// of each by its path in the project's folder, with slashes.
export interface ProjectFiles {
  [path: string]: string;
}
