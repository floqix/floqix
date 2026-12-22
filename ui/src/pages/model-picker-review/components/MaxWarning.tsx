import { DangerTriangle } from '@mynaui/icons-react';

const MAX_EFFORT_WARNING = 'Max effort can use far more tokens and take much longer to answer. Keep it for the hardest tasks.';

// The amber triangle beside the Max effort level, as the model label under the text box
// draws it today (see ModelLabel): caution amber, 13px, with a tooltip that says what
// Max costs.
export function MaxWarning() {
  return (
    <span role="img" aria-label={MAX_EFFORT_WARNING} title={MAX_EFFORT_WARNING} className="flex shrink-0 text-caution">
      <DangerTriangle size={13} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
    </span>
  );
}
