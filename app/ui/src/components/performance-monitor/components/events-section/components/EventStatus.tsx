// Whether an event is still on the bus (onBus): a dot and its words, as a host's status has on
// Hosts, as a colour alone would be lost on some. Blue is for what goes on, as in the sidebar.
interface EventStatusProps {
  onBus: boolean;
}

export function EventStatus({ onBus }: EventStatusProps) {
  return (
    <span className={`flex items-center gap-1.5 whitespace-nowrap ${onBus ? 'text-foreground' : 'text-muted-foreground'}`}>
      <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${onBus ? 'bg-working' : 'bg-status-quiet'}`} />
      {onBus ? 'On the bus' : 'Removed'}
    </span>
  );
}
