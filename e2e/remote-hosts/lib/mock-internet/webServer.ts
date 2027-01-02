import { once } from 'node:events';
import fs from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import https from 'node:https';
import { pipeline } from 'node:stream/promises';
import { PreparedFiles } from '../preparedFiles.ts';
import type { SiteAnswer } from './siteAnswer.ts';
import { SiteRequest } from './siteRequest.ts';

// The web server of the mock internet (see MockInternet), which answers for every site on
// it, over HTTPS, with a certificate for their names that the tests' hosts trust (see
// Certificates). Which site a request is for, and what it answers, is for respond to say.
export class WebServer {
  private static readonly PORT = 443;

  private readonly server: https.Server;

  private constructor(respond: (request: SiteRequest) => Promise<SiteAnswer>) {
    const files = { key: fs.readFileSync(PreparedFiles.CERTIFICATE_KEY), cert: fs.readFileSync(PreparedFiles.CERTIFICATE) };
    this.server = https.createServer(files, (request, response) => void WebServer.answer(request, response, respond));
  }

  // Starts one that listens at address.
  static async start(address: string, respond: (request: SiteRequest) => Promise<SiteAnswer>) {
    const web = new WebServer(respond);
    web.server.listen(WebServer.PORT, address);
    await once(web.server, 'listening');
    return web;
  }

  // Stops it, with the connections it has.
  async stop() {
    const closed = once(this.server, 'close');
    this.server.close();
    this.server.closeAllConnections();
    await closed;
  }

  // Answers request as respond says. A body that fails partway, as one that's cut off does
  // (see CutOffDownload), takes the connection with it, and so does a client that goes.
  private static async answer(request: IncomingMessage, response: ServerResponse, respond: (request: SiteRequest) => Promise<SiteAnswer>) {
    try {
      const answer = await respond(await SiteRequest.read(request));
      response.writeHead(answer.status, answer.headers);
      await pipeline(answer.stream(), response);
    } catch {
      response.destroy();
    }
  }
}
