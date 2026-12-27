// Opens the New project dialog from outside the sidebar, whose Projects section has it (see
// ProjectsSection): the Projects page opens it for a project, and the Hosts page to add a
// container or host, or for a project on one. So there's one dialog, and a host added from any of
// them shows and connects the same way.
//
// One NewProjectOpener serves the whole page, a service that components are handed rather
// than import: renderer.tsx makes it as the page loads and provides it
// (NewProjectOpener.Context). What opens the dialog gets it with
// NewProjectOpener.useNewProjectOpener, and what has the dialog opens it as
// NewProjectOpener.useOnOpen tells it to.
import { useContext, useEffect, useLayoutEffect, useRef } from 'react';
import { ServiceContext } from '@/lib/serviceContext';
import type { NewProjectStart } from './NewProjectStart';

export class NewProjectOpener {
  // Hands the one NewProjectOpener down from renderer.tsx to every part of the page. It
  // holds nothing outside it, where there's none.
  static readonly Context = ServiceContext.create<NewProjectOpener>();

  private readonly listeners = new Set<(start: NewProjectStart) => void>();

  // The NewProjectOpener that renderer.tsx made, for a component that opens the dialog.
  static useNewProjectOpener(): NewProjectOpener {
    const opener = useContext(NewProjectOpener.Context);
    if (!opener) throw new Error('Found no NewProjectOpener.Context above the component (see renderer.tsx).');
    return opener;
  }

  // Calls onOpen, the one of the component's latest render, each time something opens the
  // dialog, for the component that has it.
  static useOnOpen(onOpen: (start: NewProjectStart) => void) {
    const opener = NewProjectOpener.useNewProjectOpener();
    const latest = useRef(onOpen);
    useLayoutEffect(() => {
      latest.current = onOpen;
    });
    useEffect(() => {
      const listener = (start: NewProjectStart) => latest.current(start);
      opener.listeners.add(listener);
      return () => {
        opener.listeners.delete(listener);
      };
    }, [opener]);
  }

  // Opens the dialog where it starts from the sidebar's +.
  openAtStart() {
    this.open({});
  }

  // Opens the dialog on the page that adds a container or a host.
  openToAddHost() {
    this.open({ addHost: true });
  }

  // Opens the dialog on a new project's name, on the host whose ID is hostId, or without one,
  // on the local machine.
  openOn(hostId?: number) {
    this.open(hostId === undefined ? { localProject: true } : { hostId });
  }

  private open(start: NewProjectStart) {
    for (const listener of this.listeners) listener(start);
  }
}
