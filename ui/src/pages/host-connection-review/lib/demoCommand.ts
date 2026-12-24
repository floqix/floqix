import { AccessCommand } from '../../../components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/accessCommand.ts';

// The command the demos show, as Add a host makes it, with a key and a pairing code that
// authorize nothing.
export class DemoCommand {
  static readonly TEXT = AccessCommand.of('ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIExampleKeyThatAuthorizesNothing000000000000 floqix-app', '00112233445566778899aabbccddeeff');
}
