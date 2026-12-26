// What the call searches for, and the tools it loads by name instead (as select:Read,Edit),
// if any.
import { StepLabelInput } from '../stepLabelInput.ts';

export class ToolSearchStepLabelInput extends StepLabelInput {
  readonly query: string | undefined;
  readonly names: string[];

  constructor(given: StepLabelInput) {
    super(given.step);
    this.query = given.text('query');
    this.names = ToolSearchStepLabelInput.toolsToLoad(given.text('query'));
  }

  private static toolsToLoad(query: string | undefined) {
    if (!query || !/^select:/i.test(query)) return [];
    return query
      .slice('select:'.length)
      .split(',')
      .map((name) => name.trim())
      .filter(Boolean);
  }
}
