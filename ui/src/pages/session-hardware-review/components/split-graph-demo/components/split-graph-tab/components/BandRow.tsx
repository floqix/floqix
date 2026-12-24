import type { FocusEvent } from 'react';
import { ChevronRight } from '@mynaui/icons-react';
import { BandTones } from '../lib/bandTones';
import type { Band } from '../lib/interfaces/Band';

// A band's row under option B's graph (band): a square of its colour, its name over a few
// words on it, what it takes now, or at the moment the graph is pointed at (now), and the
// most it took over the time the graph shows (peak). A row whose band can be split further
// is a button, which buttonRef gets, that does (onOpen). Pointing at a row, or reaching it
// with the keyboard, goes to onPoint, with its key, and leaving it with nothing.
//
// Its look: 44px tall, with 8px corners and the 4% tint while pointed at; the square 8px
// with 2px corners, level with the name; the name in 13px over the words in 11px grey, a
// command in the mono font; the figures in 13px, the most in grey, in columns of 58px; and
// a 12px arrow at the end of one that opens.
interface BandRowProps {
  band: Band;
  now: string;
  peak: string;
  buttonRef: (button: HTMLButtonElement | null) => void;
  onOpen: () => void;
  onPoint: (key: string | undefined) => void;
}

export function BandRow({ band, now, peak, buttonRef, onOpen, onPoint }: BandRowProps) {
  const row = (
    <>
      <span className="flex min-w-0 items-start gap-2">
        <span aria-hidden="true" className={`mt-1.5 size-2 shrink-0 rounded-[2px] ${BandTones.SQUARES[band.tone]}`} />
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-control text-foreground">{band.name}</span>
          <span className="truncate text-caption text-muted-foreground">
            {band.detail}
            {band.command ? <span className="font-mono">{band.command}</span> : null}
          </span>
        </span>
      </span>
      <span className="text-right text-control text-foreground tabular-nums">{now}</span>
      <span className="text-right text-control text-muted-foreground tabular-nums">{peak}</span>
      <span className="flex h-5 items-center">{band.opens ? <ChevronRight size={12} stroke={2} aria-hidden="true" className="text-passive" /> : null}</span>
    </>
  );
  const look = 'grid min-h-11 w-full grid-cols-[minmax(0,1fr)_58px_58px_12px] items-start gap-x-3 rounded-lg px-2 py-1 text-left';

  function handleClick() {
    onOpen();
  }

  function handlePointerEnter() {
    onPoint(band.key);
  }

  function handlePointerLeave() {
    onPoint(undefined);
  }

  function handleFocus() {
    onPoint(band.key);
  }

  function handleBlur(event: FocusEvent<HTMLLIElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) onPoint(undefined);
  }

  return (
    <li onPointerEnter={handlePointerEnter} onPointerLeave={handlePointerLeave} onFocus={handleFocus} onBlur={handleBlur}>
      {band.opens ? (
        <button
          ref={buttonRef}
          type="button"
          onClick={handleClick}
          className={`${look} cursor-pointer outline-none transition-colors duration-150 hover:bg-interactive-hover focus-visible:bg-interactive-hover motion-reduce:transition-none`}
        >
          {row}
        </button>
      ) : (
        <div className={`${look} transition-colors duration-150 hover:bg-interactive-hover motion-reduce:transition-none`}>{row}</div>
      )}
    </li>
  );
}
