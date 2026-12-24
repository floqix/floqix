// A figure in a column of the lists, such as a row's CPU (words), or a dash when there's
// none to give. In the main list the figures are a size larger (large) than in what a row
// opens.
//
// Its look: right-aligned in its column, in 13px or 12px tabular figures, near-black, or
// light grey for a dash.
interface UsageFigureProps {
  words: string | undefined;
  large?: boolean;
}

export function UsageFigure({ words, large = false }: UsageFigureProps) {
  return <span className={`min-w-0 text-right tabular-nums ${large ? 'text-control' : 'text-small'} ${words === undefined ? 'text-passive' : 'text-foreground'}`}>{words ?? '–'}</span>;
}
