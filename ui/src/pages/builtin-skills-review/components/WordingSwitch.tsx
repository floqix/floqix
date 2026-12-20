import { DemoWording, type Wording } from '../lib/demoWording';

// The switch over each demo that tries the words for the skills that come with Floqix:
// "Call them", then Built-in, System, Bundled, From Floqix and Harness, the one in use
// pressed. Picking one changes every demo's words at once (see DemoWording).
//
// Its look: 12px grey words, then quiet 28px buttons, the one in use with the 7% tint and
// near-black text, the others grey, with the 4% tint while pointed at.
export function WordingSwitch() {
  const wording = DemoWording.useWording();

  return (
    <div role="group" aria-label="What to call them" className="flex flex-wrap items-center gap-1">
      <span className="pr-1.5 text-small text-muted-foreground">Call them</span>
      {DemoWording.ALL.map((each) => (
        <WordingButton key={each} wording={each} chosen={each === wording} />
      ))}
    </div>
  );
}

// One of the words to try (wording), pressed while it's the one in use (chosen).
interface WordingButtonProps {
  wording: Wording;
  chosen: boolean;
}

function WordingButton({ wording, chosen }: WordingButtonProps) {
  function handleClick() {
    DemoWording.set(wording);
  }

  return (
    <button
      type="button"
      aria-pressed={chosen}
      onClick={handleClick}
      className={[
        'h-7 cursor-pointer rounded-md px-2.5 text-small outline-none focus-visible:bg-interactive-hover',
        chosen ? 'bg-interactive-active text-foreground' : 'text-muted-foreground hover:bg-interactive-hover hover:text-foreground',
      ].join(' ')}
    >
      {DemoWording.wordsOf(wording).name}
    </button>
  );
}
