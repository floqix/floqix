// Answers with the mock claude's settings, as claude does: those it has from the project it
// works in, and what it applies, its model and its effort level.
import type { MockProject } from '../../mockProject.main.ts';
import { RecordedTurns } from '../../recordedTurns.main.ts';
import { ControlRequestHandler } from '../controlRequestHandler.main.ts';
import type { ControlRequestInput } from '../controlRequestInput.main.ts';
import { ControlRequestOutput } from '../controlRequestOutput.main.ts';

export class GetSettingsControlRequestHandler extends ControlRequestHandler {
  private readonly project: MockProject;
  private readonly effort: string;

  constructor(project: MockProject, effort: string) {
    super();
    this.project = project;
    this.effort = effort;
  }

  isMatch(given: ControlRequestInput) {
    return given.request.subtype === 'get_settings';
  }

  handle() {
    const settings = this.project.settings();
    const sources = settings === undefined ? [] : [{ source: 'projectSettings', settings }];
    return new ControlRequestOutput({ sources, applied: { model: RecordedTurns.MODEL, effort: this.effort } });
  }
}
