// What the app's local backend runs from (see LocalBackend): the folder it keeps its records,
// its log and its address in (folder), the command that starts it (program), and which build
// of it that is (build).
import type { BackendProgram } from './backendProgram.main.ts';

export interface LocalBackendOptions {
  folder: string;
  program: BackendProgram;
  build: string;
}
