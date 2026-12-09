// Runs in the main process (see the top of main.ts): the model and effort level claude
// works with, which the page asks for through window.claude.settings (see preload.ts).
// ModelLabel shares them with every chat's text box and shows them. Each run says them
// too (see launchClaude in ClaudeInput.main.ts). The class is named ModelSettings, as
// ClaudeSettings is the type of what it gives (see src/lib/bridge.ts).
import type { ClaudeSettings } from '../../lib/bridge.ts';
import { Bridge } from '../../lib/bridge.main.ts';
import { ClaudeCommand } from './claudeCommand.main.ts';
import { ModelName } from './modelName.main.ts';
import type { StreamMessage } from './lib/interfaces/StreamMessage.main.ts';
import type { SettingsReply } from './lib/interfaces/SettingsReply.main.ts';

export class ModelSettings {
  // Asks claude, on its stdin, for the model and effort level it works with, as Claude
  // Code settles them from its settings and the environment. claude answers at once, with
  // no call to the model, in a control_response line with this request_id.
  static readonly ID = 'settings';
  static readonly REQUEST = `${JSON.stringify({ type: 'control_request', request_id: ModelSettings.ID, request: { subtype: 'get_settings' } })}\n`;

  // Answers the page from the moment main.ts imports this file.
  static {
    Bridge.handle('claude:settings', () => ModelSettings.ask());
  }

  // The model and effort level from claude's answer to REQUEST (reply): { model, effort },
  // the model by its name (see ModelName.of) and the effort as claude names it ('low',
  // 'medium', 'high', 'xhigh' or 'max'), or null when the model has no effort levels.
  // Undefined when the answer doesn't name a model.
  static of(reply: SettingsReply | undefined): ClaudeSettings | undefined {
    const applied = reply?.applied;
    if (typeof applied?.model !== 'string') return undefined;
    return { model: ModelName.of(applied.model), effort: applied.effort ?? null };
  }

  // The model and effort level claude works with (see of), from a claude given no prompt,
  // so nothing goes to the model; undefined when it doesn't say within 30s. The page asks
  // once, to show them before the first message (each run also says; see launchClaude in
  // ClaudeInput.main.ts).
  private static ask() {
    return new Promise<ClaudeSettings | undefined>((resolve) => {
      const child = ClaudeCommand.spawn(['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose']);
      let partial = '';
      let done = false;
      const timer = setTimeout(() => {
        finish(undefined);
        child.kill();
      }, 30_000);

      // Closing stdin lets claude exit.
      function finish(settings: ClaudeSettings | undefined) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        child.stdin.end();
        resolve(settings);
      }

      child.stdout.setEncoding('utf8');
      child.stdout.on('data', (chunk: string) => {
        const lines = (partial + chunk).split('\n');
        partial = lines.pop() ?? '';
        for (const line of lines) {
          let message: StreamMessage;
          try {
            message = JSON.parse(line);
          } catch {
            continue;
          }
          if (message.type === 'control_response' && message.response?.request_id === ModelSettings.ID) {
            finish(ModelSettings.of(message.response.response));
          }
        }
      });
      child.on('error', () => finish(undefined));
      child.on('close', () => finish(undefined));
      child.stdin.on('error', () => {});
      child.stdin.write(ModelSettings.REQUEST);
    });
  }
}
