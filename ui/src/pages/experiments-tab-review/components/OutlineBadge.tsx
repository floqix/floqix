// A word in a small outlined badge (label), such as how near done an experiment is, or
// the Experiment tag on the sidebar's Board row in option B. Its look is the host's badge
// on a project's row (ProjectItem): a round-ended outline 16px tall, 6px in at the sides,
// of 10px medium near-black text.
interface OutlineBadgeProps {
  label: string;
}

export function OutlineBadge({ label }: OutlineBadgeProps) {
  return (
    <span className="inline-flex h-4 shrink-0 items-center rounded-full border border-border px-1.5 text-micro font-medium whitespace-nowrap text-foreground">
      {label}
    </span>
  );
}
