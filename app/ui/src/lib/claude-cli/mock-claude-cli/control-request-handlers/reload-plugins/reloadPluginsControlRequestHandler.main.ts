// Answers with the plugins the mock claude has loaded, as claude does: one, garden, whose
// skill it lists as it initializes (see InitializeControlRequestHandler) and whose MCP server
// it reports with the rest (see McpStatusControlRequestHandler).
import { ControlRequestHandler } from '../controlRequestHandler.main.ts';
import type { ControlRequestInput } from '../controlRequestInput.main.ts';
import { ControlRequestOutput } from '../controlRequestOutput.main.ts';

export class ReloadPluginsControlRequestHandler extends ControlRequestHandler {
  private static readonly PLUGINS = [{ name: 'garden', path: '/plugins/garden', source: 'garden@community', version: '1.0.0' }];

  isMatch(given: ControlRequestInput) {
    return given.request.subtype === 'reload_plugins';
  }

  handle() {
    return new ControlRequestOutput({ plugins: ReloadPluginsControlRequestHandler.PLUGINS, error_count: 0 });
  }
}
