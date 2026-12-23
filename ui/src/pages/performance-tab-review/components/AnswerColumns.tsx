// A figure for each of the last answers (values, the oldest first, the last the latest
// answer) as a row of thin columns, each as tall as its share of the largest, the latest
// in near-black and the rest in light grey, as a stat tile's trend has the latest period
// in the accent. A picture of figures written beside it, so screen readers skip it.
//
// Its look: 24px tall, columns 6px wide and 2px apart, with 2px round tops, the shortest
// still a sliver, their heights moving over 500ms as they change.
interface AnswerColumnsProps {
  values: number[];
}

export function AnswerColumns({ values }: AnswerColumnsProps) {
  const largest = Math.max(Number.EPSILON, ...values);

  return (
    <div aria-hidden="true" className="flex h-6 shrink-0 items-end gap-0.5">
      {values.map((value, index) => (
        <div
          key={index}
          className={`w-1.5 rounded-t-[2px] transition-[height] duration-500 motion-reduce:transition-none ${index === values.length - 1 ? 'bg-primary' : 'bg-passive'}`}
          style={{ height: `${Math.max(8, (100 * value) / largest)}%` }}
        />
      ))}
    </div>
  );
}
