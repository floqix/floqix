import type { HostServerUpdaterOptions } from '../HostServerUpdaterOptions.ts';

// What RealHostServerUpdater works with.
export interface RealHostServerUpdaterOptions extends HostServerUpdaterOptions {
  // The URL of the archive that has the latest version (see packaging/pack.sh, beside src/).
  archive: string;
}
