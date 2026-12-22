// Under a demo, how to try it (hint), until something in it is clicked that would open
// GitHub; from then on, the address that click would open in your browser (opened), as
// the demos open nothing.
//
// Its look: a 12px grey line, the address in the mono font in near-black.
interface LinkReadoutProps {
  hint: string;
  opened?: string;
}

export function LinkReadout({ hint, opened }: LinkReadoutProps) {
  return (
    <p aria-live="polite" className="text-small text-muted-foreground">
      {opened ? (
        <>
          Would open <span className="font-mono text-foreground">{opened}</span> in your browser.
        </>
      ) : (
        hint
      )}
    </p>
  );
}
