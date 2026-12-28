// Answers with the mock claude's settings, as claude does: those it has from the project it
// works in, which are all it has, and what it applies, its model and its effort level (see
// MockModelSettings).
import type { MockModelSettings } from '../../mockModelSettings.main.ts';
import type { MockProject } from '../../mockProject.main.ts';
import { ControlRequestHandler } from '../controlRequestHandler.main.ts';
import type { ControlRequestInput } from '../controlRequestInput.main.ts';
import { ControlRequestOutput } from '../controlRequestOutput.main.ts';

export class GetSettingsControlRequestHandler extends ControlRequestHandler {
  private readonly project: MockProject;
  private readonly modelSettings: MockModelSettings;

  constructor(project: MockProject, modelSettings: MockModelSettings) {
    super();
    this.project = project;
    this.modelSettings = modelSettings;
  }

  isMatch(given: ControlRequestInput) {
    return given.request.subtype === 'get_settings';
  }

  handle() {
    const settings = this.project.settings();
    const sources = settings === undefined ? [] : [{ source: 'projectSettings', settings }];
    return new ControlRequestOutput({ effective: settings ?? {}, sources, applied: this.modelSettings.applied() });
  }
}
