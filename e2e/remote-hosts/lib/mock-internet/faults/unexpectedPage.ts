import { SiteAnswer } from '../siteAnswer.ts';
import { Fault } from './fault.ts';

// The site answers everything with a page of its own, and says that's what was asked for,
// as claude.ai does in a country where Claude isn't available, and a company's proxy for
// what it blocks.
export class UnexpectedPage extends Fault {
  async answer() {
    return SiteAnswer.page('Not available', "<h1>This site isn't available here</h1>");
  }
}
