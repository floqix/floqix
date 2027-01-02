// What Claude would have in a new session in each project, and in none (see TaskCustomizations), as
// it was last read, kept for the app's run, so that a page which shows it has it at once, while it's
// read again (see CustomizationStore).
//
// One KnownProjectCustomizations keeps it for the whole page, a service that components are handed
// rather than import: renderer.tsx makes it as the page loads and provides it
// (KnownProjectCustomizations.Context), and a page's CustomizationStore is made with the one that
// KnownProjectCustomizations.useKnownProjectCustomizations gives.
import { useContext } from 'react';
import type { Project, TaskCustomizations } from '@/lib/bridge';
import { ServiceContext } from '@/lib/serviceContext';

export class KnownProjectCustomizations {
  // Hands the one KnownProjectCustomizations down from renderer.tsx to every part of the page. It
  // holds nothing outside it, where there's none.
  static readonly Context = ServiceContext.create<KnownProjectCustomizations>();

  // What was read last, by the project it was read for (see keyOf).
  private readonly known = new Map<string, TaskCustomizations>();

  // The KnownProjectCustomizations that renderer.tsx made.
  static useKnownProjectCustomizations(): KnownProjectCustomizations {
    const known = useContext(KnownProjectCustomizations.Context);
    if (!known) throw new Error('useKnownProjectCustomizations found no KnownProjectCustomizations.Context above it (see renderer.tsx).');
    return known;
  }

  // What tells what was read for project, or for No project when it's left out, from the rest: its
  // ID, with its host and folder, as both can change, and what Claude would have there with them.
  static keyOf(project?: Project) {
    return project ? `${project.id} ${project.hostId ?? 'local'} ${project.path}` : 'none';
  }

  // What was read last for project, or for No project when it's left out, or undefined when nothing
  // has been.
  of(project?: Project) {
    return this.known.get(KnownProjectCustomizations.keyOf(project));
  }

  // Keeps what was just read (customizations) for project, or for No project when it's left out.
  keep(customizations: TaskCustomizations, project?: Project) {
    this.known.set(KnownProjectCustomizations.keyOf(project), customizations);
  }
}
