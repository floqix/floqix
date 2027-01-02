// Electron's clipboard module (see Electron): putting text on the system's clipboard, and getting it.
export interface ElectronClipboard {
  writeText(text: string): void;
  readText(): string;
}
