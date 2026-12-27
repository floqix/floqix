import { ListingKind } from './listingKind.ts';

// An SSH host the app has, where Claude runs directly.
export class SshHostKind extends ListingKind {
  static readonly KIND = new SshHostKind();

  machineWords() {
    return 'It';
  }
}
