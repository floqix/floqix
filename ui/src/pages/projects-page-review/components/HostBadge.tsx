// The badge with the name of the host a project is on (name), as the project's row in the
// sidebar has it (see ProjectItem): a round-ended outline 16px tall, of 10px medium text,
// truncated at 96px.
interface HostBadgeProps {
  name: string;
}

export function HostBadge({ name }: HostBadgeProps) {
  return (
    <span
      title={`On ${name}`}
      className="inline-flex h-4 max-w-24 shrink-0 items-center overflow-hidden rounded-full border border-border px-1.5 text-micro font-medium whitespace-nowrap text-foreground"
    >
      <span className="truncate">{name}</span>
    </span>
  );
}
