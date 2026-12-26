import { StepStatusIcon } from '@/components/StepStatusIcon';
import type { HealthCheck } from '../lib/interfaces/HealthCheck';

// Every check on a host in option C (checks), a row to each: its icon and name, what it found,
// the limit that would fail it, and since when it has been as it is. Under one that failed is
// what to do about it, across the table. In little room, the limit is left out, and in less,
// what it found goes under its name.
interface HealthTableProps {
  checks: HealthCheck[];
}

export function HealthTable({ checks }: HealthTableProps) {
  return (
    <div className="@container px-4 py-1">
      <table className="w-full table-fixed border-collapse text-left">
        <colgroup>
          <col className="w-32 @max-md:w-28 @max-xs:w-auto" />
          <col className="@max-xs:w-0" />
          <col className="w-68 @max-2xl:w-44 @max-xl:w-0" />
          <col className="w-16" />
        </colgroup>
        <thead>
          <tr className="h-8 border-b border-border text-small text-muted-foreground">
            <th className="font-normal">Check</th>
            <th className="overflow-hidden font-normal @max-xs:invisible">Result</th>
            <th className="overflow-hidden pl-3 font-normal whitespace-nowrap @max-xl:invisible">Fails when</th>
            <th className="text-right font-normal">Since</th>
          </tr>
        </thead>
        {checks.map((check) => (
          <CheckRows key={check.name} check={check} />
        ))}
      </table>
    </div>
  );
}

// A check's row, and the one under it with what to do, when it failed.
interface CheckRowsProps {
  check: HealthCheck;
}

function CheckRows({ check }: CheckRowsProps) {
  const { name, state, result, help, failsWhen, since } = check;
  const failed = state === 'failed';

  return (
    <tbody className="border-b border-divider last:border-b-0">
      <tr className="align-top text-control">
        <td className="py-2">
          <span className="flex items-start gap-2">
            <span className="grid h-5 shrink-0 place-items-center">
              <StepStatusIcon state={state} />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className={failed ? 'font-medium text-destructive-heading' : 'text-foreground'}>{name}</span>
              <span className={`hidden tabular-nums @max-xs:block ${failed ? 'text-destructive' : 'text-muted-foreground'}`}>{result}</span>
            </span>
          </span>
        </td>
        <td className="overflow-hidden py-2 pr-2 [overflow-wrap:anywhere] tabular-nums @max-xs:invisible @max-xs:whitespace-nowrap">
          <span className={failed ? 'text-destructive' : 'text-muted-foreground'}>{result}</span>
        </td>
        <td className="overflow-hidden py-2 pl-3 text-small-relaxed text-muted-foreground @max-xl:invisible @max-xl:whitespace-nowrap">{failsWhen}</td>
        <td className="py-2 text-right text-small-relaxed whitespace-nowrap text-muted-foreground tabular-nums">{since ? `${since} ago` : '–'}</td>
      </tr>
      {failed && (
        <tr>
          <td colSpan={4} className="pr-2 pb-2.5 pl-6 text-small-relaxed text-pretty text-foreground">
            {help}
          </td>
        </tr>
      )}
    </tbody>
  );
}
