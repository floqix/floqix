import { ListingKind } from './listingKind.ts';

// A container the app has, on the local machine or on a remote host.
export class ContainerKind extends ListingKind {
  static readonly KIND = new ContainerKind();

  machineWords() {
    return 'The machine it runs on';
  }
}
