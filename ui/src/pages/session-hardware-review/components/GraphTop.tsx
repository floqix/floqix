// What the top of a graph stands for (words), such as '100% · 12 cores', on a line of its
// own over the graph, so it never covers a peak. It belongs to a picture, so screen readers
// skip it.
//
// Its look: 10px light grey, at the left.
interface GraphTopProps {
  words: string;
}

export function GraphTop({ words }: GraphTopProps) {
  return (
    <span aria-hidden="true" className="block truncate text-micro text-passive tabular-nums">
      {words}
    </span>
  );
}
