import { PreparedFiles } from '../../lib/preparedFiles.ts';
import { Programs } from '../../lib/programs.ts';

// The certificates of the mock internet: an authority of its own, which the tests' hosts
// trust beside those they come with, and one certificate, which the authority has issued for
// every site that the tests may answer for.
export class Certificates {
  // The mock sites, and the real ones that a test may have something go wrong with (see
  // MockInternet.breakDown).
  private static readonly SITES = [
    ...['floqix.com', 'ghcr.io', 'claude.com', 'claude.ai', 'platform.claude.com', 'api.anthropic.com'],
    ...['downloads.claude.ai', 'nodejs.org', 'get.docker.com', 'download.docker.com'],
  ];
  // How long they're valid: for longer than any run of the tests.
  private static readonly DAYS = '2';

  static async issue() {
    await Certificates.createAuthority();
    await Certificates.issueForSites();
  }

  private static async createAuthority() {
    const mayIssue = ['-addext', 'basicConstraints=critical,CA:TRUE', '-addext', 'keyUsage=critical,keyCertSign,cRLSign'];
    const files = ['-keyout', PreparedFiles.AUTHORITY_KEY, '-out', PreparedFiles.AUTHORITY];
    await Certificates.openssl('req', '-x509', ...Certificates.newKey('Floqix test authority'), '-days', Certificates.DAYS, ...mayIssue, ...files);
  }

  private static async issueForSites() {
    const request = `${PreparedFiles.CERTIFICATE}.request`;
    const names = Certificates.SITES.map((name) => `DNS:${name}`).join(',');
    const forServers = ['-addext', `subjectAltName=${names}`, '-addext', 'extendedKeyUsage=serverAuth'];
    await Certificates.openssl('req', ...Certificates.newKey('Mock internet'), ...forServers, '-keyout', PreparedFiles.CERTIFICATE_KEY, '-out', request);
    const authority = ['-CA', PreparedFiles.AUTHORITY, '-CAkey', PreparedFiles.AUTHORITY_KEY];
    await Certificates.openssl('x509', '-req', '-in', request, ...authority, '-days', Certificates.DAYS, '-copy_extensions', 'copyall', '-out', PreparedFiles.CERTIFICATE);
  }

  // openssl's arguments for a new key, with no password, for the subject given.
  private static newKey(subject: string) {
    return ['-newkey', 'rsa:2048', '-nodes', '-subj', `/CN=${subject}`];
  }

  private static async openssl(...args: string[]) {
    await Programs.check('openssl', args);
  }
}
