// Electron's own connection to a page's DevTools (see WebContents), over Chromium's DevTools protocol.
export interface PageDebugger {
  attach(): void;
  isAttached(): boolean;
  sendCommand(method: string, params?: object): Promise<unknown>;
  on(event: 'message', listener: (event: unknown, method: string, params: { name?: string; payload?: string }) => void): void;
}
