import { ListingKind } from './listingKind.ts';

// The local machine, where the app runs, and its host server with it.
export class LocalMachineKind extends ListingKind {
  static readonly KIND = new LocalMachineKind();

  machineWords() {
    return 'Your local machine';
  }
}
