// The page's URL, and the site it's on, such as example.com, unless it isn't a URL.
import { StepLabelInput } from '../stepLabelInput.ts';

export class WebFetchStepLabelInput extends StepLabelInput {
  readonly url: string | undefined;
  readonly site: string | undefined;

  constructor(given: StepLabelInput) {
    super(given.step);
    this.url = given.text('url');
    this.site = WebFetchStepLabelInput.siteOf(given.text('url'));
  }

  private static siteOf(url: string | undefined) {
    try {
      return url && new URL(url).host;
    } catch {
      return undefined;
    }
  }
}
