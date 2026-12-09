import { useSyncExternalStore } from 'react';
import { DangerTriangle } from '@mynaui/icons-react';
import type { ClaudeSettings } from '@/lib/bridge';

// The model and effort level Claude works with, as Claude Code settles them from its
// settings (see ModelSettings.of in src/components/claude-input/modelSettings.main.ts):
// { model, effort }, or undefined until claude has said. claude is asked once the first
// text box shows, and each chat's run says them again, so a change made to the settings
// shows from the next message on. One for the whole app, as the settings are the user's:
// every chat's text box shows the same.
let current: ClaudeSettings | undefined;
let asked = false;
const listeners = new Set<() => void>();

function report(settings: ClaudeSettings | undefined) {
  if (!settings) return;
  current = settings;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  if (!asked) {
    asked = true;
    window.claude.onSettings(report);
    // A run that has already said is newer than this answer.
    window.claude.settings().then((settings) => {
      if (!current) report(settings);
    });
  }
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// The latest settings, and a new render whenever they change.
function useClaudeSettings() {
  return useSyncExternalStore(subscribe, () => current);
}

// The effort levels by the names Claude Code's own UI gives them.
const EFFORTS: Record<string, string> = { low: 'Low', medium: 'Medium', high: 'High', xhigh: 'Extra high', max: 'Max' };

const MAX_EFFORT_WARNING = 'Max effort can use far more tokens and take much longer to answer. Keep it for the hardest tasks.';

// The model Claude works with and its effort level, under the text box: "Opus 5.5 Max".
// It only shows them; they're changed in Claude Code's settings (see useClaudeSettings),
// and it shows nothing until claude has said what they are.
//
// Its place and look: after the context meter, 28px tall, 8px in at the sides, its words
// in grey 13px text. Nothing happens on hover, as there's nothing to pick. The effort
// follows the model as Claude Code's own UI shows it, which the user asked for: in a
// lighter grey, and at max effort with an amber warning triangle (caution, 13px) whose
// tooltip says what max costs. A model with no effort levels shows only its name. In a
// narrow box the words are cut short from their end with an ellipsis, so the model's
// name goes last; the triangle stays.
export function ModelLabel() {
  const settings = useClaudeSettings();
  if (!settings) return null;
  const effort = settings.effort ? (EFFORTS[settings.effort] ?? settings.effort) : undefined;

  return (
    <p
      title="The model and effort level, from Claude Code's settings"
      className="flex h-7 min-w-0 shrink items-center gap-1 px-2 text-control whitespace-nowrap text-muted-foreground select-none"
    >
      <span className="min-w-0 truncate">
        {settings.model}
        {effort && <span className="ml-1 text-passive">{effort}</span>}
      </span>
      {settings.effort === 'max' && (
        <span role="img" aria-label={MAX_EFFORT_WARNING} title={MAX_EFFORT_WARNING} className="flex shrink-0 text-caution">
          <DangerTriangle size={13} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
        </span>
      )}
    </p>
  );
}
