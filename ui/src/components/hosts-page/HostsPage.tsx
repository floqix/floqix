import { useEffect, useRef, useState, type RefObject } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { ToolbarSearch } from '@/components/common/ToolbarSearch';
import type { Host, Project, Tab } from '@/lib/bridge';
import { ColumnArea } from '@/lib/columnArea';
import type { PositionInLine } from '@/lib/interfaces/PositionInLine';
import { SidePanelRoom } from '@/lib/sidePanelRoom';
import { HostSignIns } from '@/services/hostSignIns';
import { HostStatuses } from '@/services/hostStatuses';
import { HostVersions } from '@/services/host-versions/hostVersions';
import { NewProjectOpener } from '@/services/newProjectOpener';
import { HostPanel } from './components/HostPanel';
import { HostTableRow } from './components/HostTableRow';
import { ReconnectHostDialog } from './components/ReconnectHostDialog';
import { UpdateHostDialog } from './components/UpdateHostDialog';
import type { HostListing } from './lib/HostListing';
import { HostListings } from './lib/hostListings';

// The Hosts page, which the sidebar's Hosts row opens in the chat's place, as the user
// picked from a design review: the local machine and every host the app has (hosts) in a
// table, a row to each (HostTableRow), with its name, whether Claude can work there, and
// the sessions on it (from projects and tabs). A click on a name opens a panel beside the
// table (HostPanel) with the host's sessions, which open with a click (onOpenSession), and
// its projects; a second click, or the panel's ✕, closes it.
//
// Status says only whether Claude can work on a host, not what's wrong, as the user picked in
// a design review: while the app can't reach one, or Claude Code isn't installed or signed in
// there, it's Offline, with Reconnect, in the panel too, which opens the dialog it was added
// with (ReconnectHostDialog), and what that finds goes to onReconnectHost. Version says which
// version of the host server each host runs, and under one that isn't the latest, Update to
// opens a dialog that updates it (UpdateHostDialog). As the page opens, and as a host
// connects, claude there is asked whether it's signed in, unless it's known to be.
//
// At the top, over the table, are the page's heading with a line under it that says how many
// hosts there are and what needs you, the search, once there's more than one, and Add, which
// opens New project's Add a container or host (see NewProjectOpener). A row's ⋮ starts a
// project there, and removes the host, after asking (onRemoveHost).
//
// Its look is the Tasks page's: the heading, the search and the button as TasksHeader has
// them, over a table with 36px column headers in 12px grey over a hairline, each as wide as
// the panel's column (centre-column). In a narrow table, Sessions is hidden, as the names
// and Status matter most, and in a window too narrow for both, the panel covers the table
// until you close it (see SidePanelRoom).
interface HostsPageProps {
  hosts: Host[];
  projects: Project[];
  tabs: Tab[];
  positionInLineOf: (tab: Tab) => PositionInLine | undefined;
  onOpenSession: (id: number) => void;
  onReconnectHost: (id: number, host: Pick<Host, 'address' | 'reach' | 'linux'>) => void;
  onRemoveHost: (id: number) => void;
}

export function HostsPage({ hosts, projects, tabs, positionInLineOf, onOpenSession, onReconnectHost, onRemoveHost }: HostsPageProps) {
  const statuses = HostStatuses.useHostStatuses();
  const signIns = HostSignIns.useHostSignIns();
  const versions = HostVersions.useHostVersions();
  const newProject = NewProjectOpener.useNewProjectOpener();
  const [query, setQuery] = useState('');
  const [openKey, setOpenKey] = useState<string | null>(null);
  // The host whose Reconnect was pressed, as it was then, while its dialog is open, with what
  // takes the focus once Reconnect has gone.
  const [reconnecting, setReconnecting] = useState<{ host: Host; returnFocusTo: RefObject<HTMLElement | null> } | null>(null);
  // The host whose Update to was pressed, while its dialog is open.
  const [updatingKey, setUpdatingKey] = useState<string | null>(null);
  // The page, and whether it's too narrow for the panel beside the table.
  const pageRef = useRef<HTMLDivElement>(null);
  const tooNarrow = SidePanelRoom.useTooNarrow(pageRef);
  const listings = HostListings.of(
    { hosts, projects, tabs },
    (id) => statuses.statusOf(id),
    (id) => signIns.canWorkOn(id),
    { versionOf: (id) => versions.versionOf(id), latest: versions.latest() },
  );
  const shown = HostListings.matching(listings, query);
  const open = shown.find((each) => each.key === openKey);
  const updating = listings.find((each) => each.key === updatingKey);
  const latest = versions.latest();
  const connected = hosts.filter((host) => !HostStatuses.neverSetUp(host) && statuses.statusOf(host.id) === 'connected').map((host) => host.id);

  // Claude Code may have been installed, or Claude signed in, from a terminal there since.
  useEffect(() => {
    for (const id of connected) {
      const step = signIns.stateOf(id)?.step;
      if (step === undefined || step === 'not-installed' || step === 'signed-out') signIns.check(id);
    }
  }, [connected.join()]);

  function handleAdd() {
    newProject.openToAddHost();
  }

  function handleNewProject({ host }: HostListing) {
    newProject.openOn(host?.id);
  }

  function handleToggle({ key }: HostListing) {
    setOpenKey(key === openKey ? null : key);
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

  function handleUpdate({ key }: HostListing) {
    setUpdatingKey(key);
  }

  function handleUpdateOpenChange(isOpen: boolean) {
    if (!isOpen) setUpdatingKey(null);
  }

  function handleRemove({ host }: HostListing) {
    if (host) onRemoveHost(host.id);
  }

  function handleClose() {
    setOpenKey(null);
  }

  function handleClearSearch() {
    setQuery('');
  }

  return (
    <div ref={pageRef} className="relative flex h-full min-h-0">
      <section
        aria-label="Hosts"
        ref={ColumnArea.ref}
        inert={tooNarrow && open !== undefined}
        className="min-w-0 flex-1 overflow-y-auto pr-8.5 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]"
      >
        <div className="centre-column pt-6 pb-3">
          <header className="@container">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-1">
              <h1 className="text-heading text-foreground">Hosts</h1>
              <div className="flex items-center gap-1 @md:row-span-2">
                {listings.length > 1 && <ToolbarSearch label="Search hosts" query={query} onQueryChange={setQuery} />}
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
              <col className="w-40 @max-md:w-36" />
              <col className="w-28 @max-md:w-24" />
              <col className="w-32 @max-lg:w-0" />
              <col className="w-8" />
            </colgroup>
            <thead className="sticky top-0 z-10 bg-background">
              <tr className="h-9 border-b border-border text-small text-muted-foreground">
                <th className="pl-1.5 font-normal">Name</th>
                <th className="pl-1.5 font-normal">Status</th>
                <th className="pl-1.5 font-normal">Version</th>
                <th className="overflow-hidden pl-1.5 font-normal @max-lg:invisible">Sessions</th>
                <th className="font-normal">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((listing) => (
                <HostTableRow
                  key={listing.key}
                  listing={listing}
                  open={listing === open}
                  onToggle={() => handleToggle(listing)}
                  onReconnect={(returnFocusTo) => handleReconnect(listing, returnFocusTo)}
                  onUpdate={() => handleUpdate(listing)}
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
      {reconnecting && (
        <ReconnectHostDialog
          host={reconnecting.host}
          hosts={hosts}
          returnFocusTo={reconnecting.returnFocusTo}
          onReached={(host) => handleReached(reconnecting.host.id, host)}
          onOpenChange={handleReconnectOpenChange}
        />
      )}
      {updating?.host && latest !== null && (
        <UpdateHostDialog key={updating.key} listing={{ ...updating, host: updating.host }} latest={latest} onOpenChange={handleUpdateOpenChange} />
      )}
      {open && (
        <HostPanel
          key={open.key}
          listing={open}
          covering={tooNarrow}
          positionInLineOf={positionInLineOf}
          onOpenSession={onOpenSession}
          onNewProject={() => handleNewProject(open)}
          onReconnect={(returnFocusTo) => handleReconnect(open, returnFocusTo)}
          onClose={handleClose}
        />
      )}
    </div>
  );
}
