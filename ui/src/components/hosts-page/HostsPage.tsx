import { ColumnArea } from '@/lib/columnArea';

// The Hosts page, which the sidebar's Hosts row opens in the chat's place: a placeholder
// for now, as the user asked, with only its heading, "Hosts", drawn where the Tasks page
// has its own (see TasksPage and TasksHeader), in the panel's column (centre-column).
export function HostsPage() {
  return (
    <section aria-label="Hosts" ref={ColumnArea.ref} className="h-full overflow-hidden [scrollbar-gutter:stable] [scrollbar-width:thin]">
      <div className="centre-column px-4 pt-6 pb-3">
        <header className="px-2">
          <h1 className="text-heading text-foreground">Hosts</h1>
        </header>
      </div>
    </section>
  );
}
