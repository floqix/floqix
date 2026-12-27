import { once } from 'node:events';
import type { IncomingMessage } from 'node:http';
import https from 'node:https';
import { Answer } from '../web-server/answer.ts';
import type { SiteRequest } from '../web-server/siteRequest.ts';
import { Site } from './site.ts';

// A site that's the real one, which a host reaches through the mock internet only while
// something is wrong with it (see MockInternet.breakDown), such as get.docker.com while its
// downloads are cut off: the real download, as far as it comes.
export class RealSite extends Site {
  readonly names = [];

  async answer(request: SiteRequest) {
    const real = https.request(request.url, { method: request.method, headers: { ...request.headers, connection: 'close' } });
    real.end(request.body);
    // As the event says it is.
    const [response] = (await once(real, 'response')) as [IncomingMessage];
    return Answer.streaming(response.statusCode ?? 502, response.headers, response);
  }
}
