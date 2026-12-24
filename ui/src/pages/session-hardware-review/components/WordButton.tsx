// A small button that's a word in a line of others, such as Stop (word), in their size.
// label says to a screen reader what it acts on too, which the line around it says to
// everyone else.
//
// Its look: medium grey, darkening as you point at it, with the app's grey outline on
// keyboard focus.
interface WordButtonProps {
  word: string;
  label: string;
  onClick: () => void;
}

export function WordButton({ word, label, onClick }: WordButtonProps) {
  function handleClick() {
    onClick();
  }

  return (
    <button
      type="button"
      aria-label={label}
      onClick={handleClick}
      className="cursor-pointer rounded-xs font-medium text-muted-foreground outline-none transition-colors duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
    >
      {word}
    </button>
  );
}
