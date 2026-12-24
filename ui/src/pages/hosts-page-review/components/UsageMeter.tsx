import { MeterBar } from '@/components/common/MeterBar';

// From this share up, a host has little room left, and its bar turns amber.
const NEARLY_FULL = 85;

// How much of a host's CPU or memory is in use (percent), a small bar under its figure
// (figure), or a dash while the app has none.
interface UsageMeterProps {
  label: string;
  percent: number | undefined;
  figure: string;
}

export function UsageMeter({ label, percent, figure }: UsageMeterProps) {
  if (percent === undefined) return <span className="text-small text-passive">–</span>;
  return (
    <span className="flex min-w-0 flex-col gap-1">
      <span className="truncate text-small text-foreground tabular-nums">
        <span className="sr-only">{label} </span>
        {figure}
      </span>
      <MeterBar size="small" parts={[{ value: percent, tone: percent >= NEARLY_FULL ? 'caution' : 'passive' }]} total={100} />
    </span>
  );
}
