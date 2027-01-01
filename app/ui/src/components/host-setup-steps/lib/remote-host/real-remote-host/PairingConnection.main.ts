import type { UnverifiedConnection } from '../../../../../lib/ssh-client/real-ssh-client/realSshClient.main.ts';

// What an attempt at pairing needs of the SSH connection it goes through (see PairingAttempt):
// what joins the app to the host server, the host key ssh was shown, and what ssh said, as
// UnverifiedConnection has them.
export interface PairingConnection {
  command: UnverifiedConnection['command'];
  hostKey: UnverifiedConnection['hostKey'];
  whatItSaid: UnverifiedConnection['whatItSaid'];
}
