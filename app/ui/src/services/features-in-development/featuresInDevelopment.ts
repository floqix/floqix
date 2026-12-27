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
import { useContext } from 'react';
import { ChangeNotifier } from '@/lib/changeNotifier';
import type { FeatureInDevelopment } from '@/lib/interfaces/FeatureInDevelopment';
import { JsonStorage } from '@/lib/jsonStorage';
import { SwitchedOnFeatures } from './switchedOnFeatures';
import { ServiceContext } from '@/lib/serviceContext';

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

  // The Projects page, which lists every project in a table (see ProjectsPage): until it's on,
  // the sidebar has no All projects row, which opens it (see AllProjectsRow).
  static readonly PROJECTS: FeatureInDevelopment = {
    id: 'projects',
    name: 'Projects page',
    what: 'Show All projects in the sidebar, which opens a page that lists every project with its host, its folder, and when it was last active.',
  };

  // Each feature merged before it's finished, which the In development tab lists. Add one
  // when its code is merged unfinished, with what draws it asking isOn first, and take it
  // out, with those questions, once it's done.
  static readonly ALL: readonly FeatureInDevelopment[] = [FeaturesInDevelopment.HOSTS, FeaturesInDevelopment.PROJECTS];

  // Hands the one FeaturesInDevelopment down from renderer.tsx to every part of the page.
  // It holds nothing outside it, where there's none.
  static readonly Context = ServiceContext.create<FeaturesInDevelopment>();

  // Where localStorage keeps which are switched on.
  private static readonly KEY = 'features-in-development';

  private switchedOn = SwitchedOnFeatures.fromSaved(JsonStorage.read(localStorage, FeaturesInDevelopment.KEY));
  private readonly changes = new ChangeNotifier();

  // The FeaturesInDevelopment that renderer.tsx made, for a component that shows or asks
  // about the features in development, which draws again each time one is switched.
  static useFeaturesInDevelopment(): FeaturesInDevelopment {
    const features = useContext(FeaturesInDevelopment.Context);
    if (!features) {
      throw new Error('useFeaturesInDevelopment found no FeaturesInDevelopment.Context above it (see renderer.tsx).');
    }
    ChangeNotifier.useChanges(features.changes);
    return features;
  }

  // Whether the feature id is on, as its switch was last left.
  isOn(id: string) {
    return this.switchedOn.has(id);
  }

  // Turns the feature id on or off (on), as its switch is flipped, and keeps it so.
  switchTo(id: string, on: boolean) {
    this.switchedOn = this.switchedOn.with(id, on);
    JsonStorage.write(localStorage, FeaturesInDevelopment.KEY, this.switchedOn.saved());
    this.changes.notify();
  }
}
