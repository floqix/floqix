// The small grey button after a host's status, as the Hosts page's Retry, Install and Sign
// in are (see HostStatusCell), with the words it shows (words), named label for screen
// readers.
interface FixButtonProps {
  label: string;
  words: string;
  onClick: () => void;
}

export function FixButton({ label, words, onClick }: FixButtonProps) {
  function handleClick() {
    onClick();
  }

  return (
    <button
      type="button"
      aria-label={label}
      onClick={handleClick}
      className="h-6 shrink-0 cursor-pointer rounded-md bg-secondary px-2 text-small font-medium text-foreground outline-none hover:bg-interactive-active focus-visible:bg-interactive-active"
    >
      {words}
    </button>
  );
}
