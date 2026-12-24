import { ArrivalGlow } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/components/ArrivalGlow';

// What lights up the row of a task just made: a row of no height under it, across every
// column (columns), that scrolls it into view as it's made and draws the app's glow over
// it, the blue a commit that has just arrived in the side panel lights up in (ArrivalGlow).
interface CreatedGlowProps {
  columns: number;
}

export function CreatedGlow({ columns }: CreatedGlowProps) {
  function scrollIntoView(element: HTMLSpanElement | null) {
    element?.scrollIntoView({ block: 'nearest' });
  }

  return (
    <tr aria-hidden="true">
      <td colSpan={columns} className="relative h-0 p-0">
        <span ref={scrollIntoView} className="pointer-events-none absolute inset-x-0 bottom-0 h-10">
          <ArrivalGlow />
        </span>
      </td>
    </tr>
  );
}
