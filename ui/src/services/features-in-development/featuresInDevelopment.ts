// The features merged before they're finished: each stays off until you turn it on in
// Settings' In development tab, which every copy of the app has, as the user asked.
//
// One FeaturesInDevelopment keeps which are on for the whole page, a service that
// components are handed rather than import: renderer.tsx makes it as the page loads and
// provides it (FeaturesInDevelopment.Context). The In development tab gets it with
// FeaturesInDevelopment.useFeaturesInDevelopment to show the switches and flip them, and
// so does the code that draws a feature in development, to ask whether it's on (isOn), and
// draw again when that changes. Which are switched on is kept in the page's localStorage
// (SwitchedOnFeatures), so it lasts from one run of the app to the next, in each copy's own
// data folder.
import { createContext, useContext, useSyncExternalStore } from 'react';
import type { FeatureInDevelopment } from '@/lib/interfaces/FeatureInDevelopment';
import { SwitchedOnFeatures } from './switchedOnFeatures';

export class FeaturesInDevelopment {
  // Containers and hosts, the app's container on the local machine or a remote host, and
  // an SSH host, which a project's sessions run on, both behind one switch, as the user
  // asked: until it's on, New project's Add a container or host, on its first step, is
  // disabled, and New project skips that step while neither has been added (see
  // NewProjectDialog), and the sidebar has no Hosts row, which opens the Hosts page (see
  // HostsRow). Those already added stay either way. Its id keeps the name the
  // code gives both, hosts, so a switch turned on before stays on.
  static readonly HOSTS: FeatureInDevelopment = {
    id: 'hosts',
    name: 'Containers and hosts',
    what: "Add a container or an SSH host from New project, to run a project's sessions in the app's container or directly on a Linux host, and show Hosts in the sidebar.",
  };

  // Tasks, tickets you write for Claude, as the user asked: until it's on, the sidebar has
  // no Tasks row under Projects (see TasksRow), which opens the Tasks page, where you write
  // tasks down and have Claude pick them up.
  static readonly TASKS: FeatureInDevelopment = {
    id: 'tasks',
    name: 'Tasks',
    what: 'Show Tasks in the sidebar, under Projects: a page of the tasks you write down for Claude, which picks up the ones you set to To do.',
  };

  // Each feature merged before it's finished, which the In development tab lists. Add one
  // when its code is merged unfinished, with what draws it asking isOn first, and take it
  // out, with those questions, once it's done.
  static readonly ALL: readonly FeatureInDevelopment[] = [FeaturesInDevelopment.HOSTS, FeaturesInDevelopment.TASKS];

  // Hands the one FeaturesInDevelopment down from renderer.tsx to every part of the page.
  // It holds null outside it, where there's none.
  static readonly Context = createContext<FeaturesInDevelopment | null>(null);

  // Where localStorage keeps which are switched on.
  private static readonly KEY = 'features-in-development';

  private switchedOn = SwitchedOnFeatures.fromSaved(localStorage.getItem(FeaturesInDevelopment.KEY));
  private readonly listeners = new Set<() => void>();
  // Goes up with each change, for React to tell one state from the next.
  private version = 0;

  // The FeaturesInDevelopment that renderer.tsx made, for a component that shows or asks
  // about the features in development, which draws again each time one is switched.
  static useFeaturesInDevelopment(): FeaturesInDevelopment {
    const features = useContext(FeaturesInDevelopment.Context);
    if (!features) {
      throw new Error('useFeaturesInDevelopment found no FeaturesInDevelopment.Context above it (see renderer.tsx).');
    }
    useSyncExternalStore(features.subscribe, features.getVersion);
    return features;
  }

  // Whether the feature id is on, as its switch was last left.
  isOn(id: string) {
    return this.switchedOn.has(id);
  }

  // Turns the feature id on or off (on), as its switch is flipped, and keeps it so.
  switchTo(id: string, on: boolean) {
    this.switchedOn = this.switchedOn.with(id, on);
    localStorage.setItem(FeaturesInDevelopment.KEY, this.switchedOn.saved());
    this.changed();
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly getVersion = () => this.version;

  private changed() {
    this.version++;
    for (const listener of this.listeners) listener();
  }
}
