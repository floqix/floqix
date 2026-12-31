// The control requests of the app's that the mock claude does something for, as claude does,
// each with a handler in a folder of its own. It says of any other that it did as asked.
import type { MockScript } from '../interfaces/MockScript.main.ts';
import type { MockModelSettings } from '../mockModelSettings.main.ts';
import type { MockProject } from '../mockProject.main.ts';
import type { ControlRequestHandler } from './controlRequestHandler.main.ts';
import type { ControlRequestInput } from './controlRequestInput.main.ts';
import { ControlRequestOutput } from './controlRequestOutput.main.ts';
import { ApplyFlagSettingsControlRequestHandler } from './apply-flag-settings/applyFlagSettingsControlRequestHandler.main.ts';
import { GetSettingsControlRequestHandler } from './get-settings/getSettingsControlRequestHandler.main.ts';
import { GetTaskOutputControlRequestHandler } from './get-task-output/getTaskOutputControlRequestHandler.main.ts';
import { InitializeControlRequestHandler } from './initialize/initializeControlRequestHandler.main.ts';
import { InterruptControlRequestHandler } from './interrupt/interruptControlRequestHandler.main.ts';
import { McpStatusControlRequestHandler } from './mcp-status/mcpStatusControlRequestHandler.main.ts';
import { ReloadPluginsControlRequestHandler } from './reload-plugins/reloadPluginsControlRequestHandler.main.ts';
import { SetModelControlRequestHandler } from './set-model/setModelControlRequestHandler.main.ts';
import { SetPermissionModeControlRequestHandler } from './set-permission-mode/setPermissionModeControlRequestHandler.main.ts';

export class ControlRequestHandlers {
  private readonly handlers: ControlRequestHandler[];

  // For a mock claude that works in project with the model and effort level that
  // modelSettings keeps, whose script says which models it offers and what its commands in
  // the background printed. stop stops its turn, answering the request with the ID it's
  // given, and setMode has it work in the permission mode it's given, if any, and says which
  // it's in.
  constructor(
    project: MockProject,
    modelSettings: MockModelSettings,
    { outputs, models }: MockScript,
    stop: (id: string, cancelQueued: boolean) => void,
    setMode: (mode?: string) => string,
  ) {
    this.handlers = [
      new InterruptControlRequestHandler(stop),
      new GetSettingsControlRequestHandler(project, modelSettings),
      new InitializeControlRequestHandler(project, modelSettings, models),
      new McpStatusControlRequestHandler(project),
      new ReloadPluginsControlRequestHandler(),
      new GetTaskOutputControlRequestHandler(outputs),
      new SetPermissionModeControlRequestHandler(setMode),
      new SetModelControlRequestHandler(modelSettings),
      new ApplyFlagSettingsControlRequestHandler(modelSettings),
    ];
  }

  handle(given: ControlRequestInput): ControlRequestOutput {
    for (const handler of this.handlers) {
      if (handler.isMatch(given)) return handler.handle(given);
    }
    return new ControlRequestOutput({});
  }
}
