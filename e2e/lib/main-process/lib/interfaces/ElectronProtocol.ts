// Electron's protocol module (see Electron), which has each URL of a scheme, such as https, answered by
// handler.
export interface ElectronProtocol {
  handle(scheme: string, handler: (request: Request) => Response): void;
}
