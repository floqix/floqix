import type { FirstLogin } from '../../../../../lib/ssh/ssh.main.ts';

// What an attempt at pairing needs of the login it goes through (see PairingAttempt): what
// joins the app to the host server, the host key ssh was shown, and what ssh said, as
// FirstLogin has them.
export interface PairingLogin {
  command: FirstLogin['command'];
  hostKey: FirstLogin['hostKey'];
  whatItSaid: FirstLogin['whatItSaid'];
}
