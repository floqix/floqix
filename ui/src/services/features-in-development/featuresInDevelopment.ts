// The features merged before they're finished, kept to the people building Floqix, as the
// user picked in a design review: each stays off until a developer turns it on in
// Settings' In development tab, which only a developer's copy shows (see
// featuresInDevelopment.main.ts). In any other copy, every one of them stays off.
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
  // Containers, the app's container on this computer or another, which a project's
  // sessions run in, as the user asked: until it's on, New project's Add a container, on
  // its first step, is greyed out, and New project skips that step while no container has
  // been added (see NewProjectDialog). Containers already added work either way. Its id
  // keeps the name the code gives them, hosts, so a switch turned on before stays on.
  static readonly HOSTS: FeatureInDevelopment = {
    id: 'hosts',
    name: 'Containers',
    what: "Add a container from New project, to run a project's sessions in the app's container, on this computer or another.",
  };

  // Tasks, tickets you write for Claude, as the user asked: until it's on, the sidebar has
  // no Tasks row under Projects (see TasksRow), which opens the Tasks page, where you write
  // tasks down, as Claude doesn't work on them yet.
  static readonly TASKS: FeatureInDevelopment = {
    id: 'tasks',
    name: 'Tasks',
    what: 'Show Tasks in the sidebar, under Projects, which opens a page of the tasks you write down for Claude.',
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

  // Whether this copy shows them, as the main process says: false until it has answered.
  private shown = false;
  private switchedOn = SwitchedOnFeatures.fromSaved(localStorage.getItem(FeaturesInDevelopment.KEY));
  private readonly listeners = new Set<() => void>();
  // Goes up with each change, for React to tell one state from the next.
  private version = 0;

  // Asks the main process, as the page loads, whether this copy shows them.
  constructor() {
    void window.featuresInDevelopment.shown().then((shown) => {
      this.shown = shown;
      this.changed();
    });
  }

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

  // Whether this copy shows the features in development: a developer's does.
  isShown() {
    return this.shown;
  }

  // Whether the feature id is on: only in a copy that shows them, once its switch is on.
  isOn(id: string) {
    return this.shown && this.switchedOn.has(id);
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
