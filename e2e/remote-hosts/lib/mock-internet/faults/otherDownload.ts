import { SiteAnswer } from '../siteAnswer.ts';
import { Fault } from './fault.ts';

// Each of the site's downloads is another file than it should be, the one at path, such as the
// one from before, which a cache on the way can go on giving for a while.
export class OtherDownload extends Fault {
  private readonly path: string;

  constructor(path: string) {
    super();
    this.path = path;
  }

  async answer() {
    return SiteAnswer.file(this.path, 'application/octet-stream');
  }
}
