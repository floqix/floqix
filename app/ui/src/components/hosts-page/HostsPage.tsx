import { Activity, useEffect, useState, type RefObject } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { ToolbarSearch } from '@/components/common/ToolbarSearch';
import type { Host, Project, Tab } from '@/lib/bridge';
import { ColumnArea } from '@/lib/columnArea';
import { HostAvailability } from '@/lib/host-availability/hostAvailability';
import { LocalMachine } from '@/lib/localMachine';
import { HostHealths } from '@/services/hostHealths';
import { HostSignIns } from '@/services/hostSignIns';
import { HostStatuses } from '@/services/hostStatuses';
import { HostVersions } from '@/services/host-versions/hostVersions';
import { NewProjectOpener } from '@/services/newProjectOpener';
import { HostPage } from './components/host-page/HostPage';
import { HostTableRow } from './components/HostTableRow';
import { ReconnectHostDialog } from './components/ReconnectHostDialog';
import { UpdateHostDialog } from './components/update-host-dialog/UpdateHostDialog';
import { HostChecks } from './lib/hostChecks';
import { HostListings } from './lib/hostListings';
import type { HostListing } from './lib/interfaces/HostListing';

// The Hosts page, which the sidebar's Hosts row opens in the chat's place, as the user
// picked from a design review: the local machine and every host the app has (hosts) in a
// table, a row to each (HostTableRow), with its name, how it is, and the sessions on it
// (from projects and tabs). A click on a row opens the host's own page in the table's place
// (onOpenHost, HostPage), which says how it is check by check, and whose Hosts goes back to
// the table (onOpenHosts), as you left it, searched and scrolled, with the focus on the
// host's name. The one whose page is open (openHostId) stays so through a reload.
//
// Status says how a host is in a word (see HostAvailability): Healthy; Unhealthy, while
// something there keeps Claude from working; or Offline, while the app can't reach it. Where
// that's something Reconnect puts right (see HostChecks), it's there too, and opens the dialog
// the host was added with (ReconnectHostDialog), and what that finds goes to onReconnectHost.
// Version says which version of the host server each host runs, and under one that isn't the
// latest, Update to opens a dialog that updates it (UpdateHostDialog). Both are on the host's
// page too.
//
// At the top, over the table, are the page's heading with a line under it that says how many
// hosts there are and what needs you, the search, once there's more than one, and Add, which
// opens New project's Add a container or host (see NewProjectOpener). A row's ⋮ starts a
// project there, and removes the host, after asking (onRemoveHost).
//
// Its look is the Tasks page's: the heading, the search and the button as TasksHeader has
// them, over a table with 36px column headers in 12px grey over a hairline, each as wide as
// the panel's column (centre-column). In a narrow table, Sessions is hidden, and in a very
// narrow one Version too, as the names and Status matter most, and the host's page has the
// version.
interface HostsPageProps {
  hosts: Host[];
  projects: Project[];
  tabs: Tab[];
  openHostId: number | null;
  onOpenHost: (id: number) => void;
  onOpenHosts: () => void;
  onReconnectHost: (id: number, host: Pick<Host, 'address' | 'reach' | 'linux'>) => void;
  onRemoveHost: (id: number) => void;
}

export function HostsPage({ hosts, projects, tabs, openHostId, onOpenHost, onOpenHosts, onReconnectHost, onRemoveHost }: HostsPageProps) {
  const statuses = HostStatuses.useHostStatuses();
  const healths = HostHealths.useHostHealths();
  const signIns = HostSignIns.useHostSignIns();
  const statusOf = HostAvailability.useStatusOf(hosts);
  const versions = HostVersions.useHostVersions();
  const newProject = NewProjectOpener.useNewProjectOpener();
  const [query, setQuery] = useState('');
  // The host whose page you've just come back from, whose name takes the focus, until the search
  // changes which rows there are.
  const [returnedId, setReturnedId] = useState<number | null>(null);
  // The host whose Reconnect was pressed, as it was then, while its dialog is open, with what
  // takes the focus once Reconnect has gone.
  const [reconnecting, setReconnecting] = useState<{ host: Host; returnFocusTo: RefObject<HTMLElement | null> } | null>(null);
  // The host whose Update to was pressed, while its dialog is open, with what takes the focus
  // once Update to has gone.
  const [updating, setUpdating] = useState<{ id: number; returnFocusTo: RefObject<HTMLElement | null> } | null>(null);
  const latest = versions.latest();
  const listings = HostListings.of(
    { hosts, projects, tabs },
    statusOf,
    { versionOf: (id) => versions.versionOf(id), updateOf: (id) => versions.updateOf(id) },
  );
  const shown = HostListings.matching(listings, query);
  const open = listings.find((each) => each.id === openHostId);
  const outdated = listings.find((each) => each.id === updating?.id);

  // Nothing is known of the local machine until its host server has run, which this has it do.
  useEffect(() => {
    healths.check(LocalMachine.ID);
  }, []);

  // Everything that's checked of the host that listing is of.
  function checksOf(listing: HostListing) {
    const { id } = listing;
    return HostChecks.of(listing, healths.healthOf(id), { step: signIns.stateOf(id)?.step, account: signIns.accountOf(id) });
  }

  function handleAdd() {
    newProject.openToAddHost();
  }

  function handleNewProject({ host }: HostListing) {
    newProject.openOn(host?.id);
  }

  function handleOpen({ id }: HostListing) {
    onOpenHost(id);
  }

  function handleBack({ id }: HostListing) {
    setReturnedId(id);
    onOpenHosts();
  }

  function handleReconnect({ host }: HostListing, returnFocusTo: RefObject<HTMLElement | null>) {
    if (host) setReconnecting({ host, returnFocusTo });
  }

  function handleReconnectOpenChange(isOpen: boolean) {
    if (!isOpen) setReconnecting(null);
  }

  // The app has connected to the host with the ID id, in the way host gives.
  function handleReached(id: number, host: Pick<Host, 'address' | 'reach' | 'linux'>) {
    onReconnectHost(id, host);
    statuses.reached(id);
  }

  function handleUpdate({ id }: HostListing, returnFocusTo: RefObject<HTMLElement | null>) {
    setUpdating({ id, returnFocusTo });
  }

  function handleUpdateOpenChange(isOpen: boolean) {
    if (!isOpen) setUpdating(null);
  }

  function handleRemove({ host }: HostListing) {
    if (host) onRemoveHost(host.id);
  }

  function handleQueryChange(next: string) {
    setReturnedId(null);
    setQuery(next);
  }

  function handleClearSearch() {
    handleQueryChange('');
  }

  return (
    <>
      {/* While a host's page shows in the table's place, React keeps the table but shows none of
          it, so coming back finds it as you left it. */}
      <Activity mode={open ? 'hidden' : 'visible'}>
        <section
          aria-label="Hosts"
          ref={ColumnArea.ref}
          className="relative h-full overflow-y-auto pr-8.5 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]"
        >
          <div className="centre-column pt-6 pb-3">
            <header className="@container">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-1">
                <h1 className="text-heading text-foreground">Hosts</h1>
                <div className="flex items-center gap-1 @md:row-span-2">
                  {listings.length > 1 && <ToolbarSearch label="Search hosts" query={query} onQueryChange={handleQueryChange} />}
                  <button type="button" aria-label="Add a container or host" onClick={handleAdd} className={PageButtons.PRIMARY_SM}>
                    Add
                  </button>
                </div>
                <p className="text-control text-pretty text-muted-foreground @max-md:col-span-2">{HostListings.summary(listings)}</p>
              </div>
            </header>
          </div>
          <div className="centre-column @container pb-8">
            <table className="w-full table-fixed border-collapse text-left">
              <colgroup>
                <col />
                <col className="w-40 @max-sm:w-24" />
                <col className="w-28 @max-md:w-20 @max-sm:w-0" />
                <col className="w-32 @max-lg:w-0" />
                <col className="w-8" />
              </colgroup>
              <thead className="sticky top-0 z-10 bg-background">
                <tr className="h-9 border-b border-border text-small text-muted-foreground">
                  <th className="pl-1.5 font-normal">Name</th>
                  <th className="pl-1.5 font-normal">Status</th>
                  <th className="overflow-hidden pl-1.5 font-normal @max-sm:invisible">Version</th>
                  <th className="overflow-hidden pl-1.5 font-normal @max-lg:invisible">Sessions</th>
                  <th className="font-normal">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {shown.map((listing) => (
                  <HostTableRow
                    key={listing.id}
                    listing={listing}
                    reconnects={checksOf(listing).some((check) => check.reconnects)}
                    returned={listing.id === returnedId}
                    onOpen={() => handleOpen(listing)}
                    onReconnect={(returnFocusTo) => handleReconnect(listing, returnFocusTo)}
                    onUpdate={(returnFocusTo) => handleUpdate(listing, returnFocusTo)}
                    onNewProject={() => handleNewProject(listing)}
                    onRemove={() => handleRemove(listing)}
                  />
                ))}
              </tbody>
            </table>
            {shown.length === 0 && (
              <div className="flex flex-col items-center gap-1 py-12 text-center">
                <p className="text-control font-medium text-foreground">No hosts match.</p>
                <button type="button" onClick={handleClearSearch} className={PageButtons.QUIET_SM}>
                  Clear search
                </button>
              </div>
            )}
          </div>
        </section>
      </Activity>
      {open && (
        <HostPage
          key={open.id}
          listing={open}
          checks={checksOf(open)}
          onReconnect={(returnFocusTo) => handleReconnect(open, returnFocusTo)}
          onUpdate={(returnFocusTo) => handleUpdate(open, returnFocusTo)}
          onNewProject={() => handleNewProject(open)}
          onRemove={() => handleRemove(open)}
          onBack={() => handleBack(open)}
        />
      )}
      {reconnecting && (
        <ReconnectHostDialog
          host={reconnecting.host}
          hosts={hosts}
          returnFocusTo={reconnecting.returnFocusTo}
          onReached={(host) => handleReached(reconnecting.host.id, host)}
          onOpenChange={handleReconnectOpenChange}
        />
      )}
      {updating && outdated?.host && latest !== null && (
        <UpdateHostDialog
          key={outdated.id}
          listing={{ ...outdated, host: outdated.host }}
          latest={latest}
          returnFocusTo={updating.returnFocusTo}
          onOpenChange={handleUpdateOpenChange}
        />
      )}
    </>
  );
}
