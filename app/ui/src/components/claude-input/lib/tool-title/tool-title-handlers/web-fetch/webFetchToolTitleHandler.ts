// Titles a page Claude fetches.
import { ToolCallTitle } from '../toolCallTitle.ts';
import { ToolTitleHandler } from '../toolTitleHandler.ts';
import type { ToolTitleInput } from '../toolTitleInput.ts';
import { WebFetchToolTitleInput } from './webFetchToolTitleInput.ts';

export class WebFetchToolTitleHandler extends ToolTitleHandler {
  isMatch(given: ToolTitleInput) {
    return given.step.tool === 'WebFetch';
  }

  handle(given: ToolTitleInput) {
    const input = new WebFetchToolTitleInput(given);
    return new ToolCallTitle('Web Fetch', input.url);
  }
}
