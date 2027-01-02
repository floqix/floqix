import type { SiteAnswer } from '../siteAnswer.ts';

// What's wrong with a site while a test has it so (see MockInternet.breakDown), as it can
// be on the real internet. Whoever asks for the site meets it over DNS and HTTPS, as it is,
// so it's their own programs that fail, such as curl.
export abstract class Fault {
  // Whether the site's name still resolves.
  readonly resolves: boolean = true;

  // What a request gets in place of the site's own answer, which ask gets.
  abstract answer(ask: () => Promise<SiteAnswer>): Promise<SiteAnswer>;
}
