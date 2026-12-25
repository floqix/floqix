// The link that starts on getting a project that can have a limit (action), in the look of
// Change limit in a session that waits its turn (see WaitingRow).
interface StepLinkProps {
  action: string;
  onStep: () => void;
}

export function StepLink({ action, onStep }: StepLinkProps) {
  function handleClick() {
    onStep();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="cursor-pointer rounded-sm text-small-relaxed text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover hover:decoration-link-hover-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {action}
    </button>
  );
}
