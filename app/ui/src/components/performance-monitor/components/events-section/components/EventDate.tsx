import { EventTime } from '../../../lib/eventTime';

// When something happened to an event (at, a Date.now() time), its date in grey before its time,
// or in grey, what stands in for it while there's none (none). In a narrow table, whose columns
// have no headers, it comes after what happened (name), and there's nothing without a time, as
// "Removed –" would read as a status.
interface EventDateProps {
  name: string;
  at: number | undefined;
  none?: string;
}

export function EventDate({ name, at, none }: EventDateProps) {
  return (
    <span className={`whitespace-nowrap ${at === undefined ? '@max-2xl:hidden' : ''}`}>
      <span className="text-muted-foreground @2xl:hidden">{name} </span>
      {at === undefined ? (
        <span className="text-muted-foreground">{none}</span>
      ) : (
        <>
          <span className="text-muted-foreground">{EventTime.date(at)},</span> {EventTime.time(at)}
        </>
      )}
    </span>
  );
}
