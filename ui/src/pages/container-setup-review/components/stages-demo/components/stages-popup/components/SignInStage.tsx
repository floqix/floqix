import { BusyLine } from '@/pages/container-setup-review/components/BusyLine';
import { CodeForm } from '@/pages/container-setup-review/components/CodeForm';
import type { PretendSetup } from '@/pages/container-setup-review/lib/pretendSetup';
import { SetupWords } from '@/pages/container-setup-review/lib/setupWords';

const LINK =
  'cursor-pointer rounded-sm text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover hover:decoration-link-hover-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

// Signing Claude in, as a step on a page of its own: what it's for, in 17px semibold and
// 13px grey, what the app waits on once your browser is open, and a link that takes a code
// instead. The button that opens your browser is at the popup's foot.
interface SignInStageProps {
  setup: PretendSetup;
}

export function SignInStage({ setup }: SignInStageProps) {
  const state = setup.state();

  function handleUseCode() {
    setup.openForCode();
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-0.5">
        <h5 className="text-state-heading text-foreground">Sign Claude in on {SetupWords.nameOf(state)}</h5>
        <p className="text-control text-muted-foreground">
          {state.signIn === 'code'
            ? "Sign in on Claude's page in your browser, then paste the code it shows here."
            : "Claude's own page opens in your browser. Sign in there, and this goes on by itself."}
        </p>
      </div>
      {state.signIn === 'code' && <CodeForm onSubmit={setup.submitCode} />}
      {state.signIn === 'browser' && <BusyLine>Waiting for your browser.</BusyLine>}
      {state.signIn === 'checking' && <BusyLine>Checking Claude's sign-in…</BusyLine>}
      {(state.signIn === 'needed' || state.signIn === 'browser') && (
        <p className="text-small-relaxed text-muted-foreground">
          Is your browser on another computer?{' '}
          <button type="button" onClick={handleUseCode} className={LINK}>
            Use a code instead
          </button>
        </p>
      )}
    </div>
  );
}
