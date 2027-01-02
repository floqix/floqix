// The session of a page in Electron (see WebContents): what its pages share, such as the scripts that
// each runs before anything of its own.
export interface ElectronSession {
  registerPreloadScript(script: { type: 'frame'; filePath: string }): string;
}
