// The page's URL.
import { ToolTitleInput } from '../toolTitleInput.ts';

export class WebFetchToolTitleInput extends ToolTitleInput {
  readonly url: string | undefined;

  constructor(given: ToolTitleInput) {
    super(given.step);
    this.url = given.text('url');
  }
}
