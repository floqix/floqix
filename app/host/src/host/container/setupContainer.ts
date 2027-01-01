// The container that host-server setup itself runs in on a host, which the app's command starts
// from the latest image, as root, with Docker's socket, which setup runs Docker through as the
// docker command does:
//
//   echo <code> | docker run -i --rm --pull always -u root
//     -v /var/run/docker.sock:/var/run/docker.sock ghcr.io/floqix/floqix
//     setup "ssh-ed25519 AAAA… floqix-app"
//
// So every system takes the same command, needing only Docker, and nothing on the host's own
// system changes but its containers. The app's container is made from the image of this one (see
// AppContainer).
import fs from 'node:fs';
import os from 'node:os';
import { Docker } from './docker/docker.ts';

export class SetupContainer {
  // What Docker says of it, or undefined when Docker knows of none by its ID, as when setup
  // isn't run with docker run.
  static inspect() {
    let mountinfo = '';
    try {
      mountinfo = fs.readFileSync('/proc/self/mountinfo', 'utf8');
    } catch {
      // Not on Linux, so the hostname is all there is.
    }
    return Docker.containerNamed(SetupContainer.idFrom(mountinfo, os.hostname()));
  }

  // Its ID, from the paths of the files Docker mounts in each container, such as /etc/hostname
  // (mountinfo, /proc/self/mountinfo's text), or its hostname, which is the start of the ID
  // unless the container was given another.
  static idFrom(mountinfo: string, hostname: string) {
    return /containers\/([0-9a-f]{64})\//.exec(mountinfo)?.[1] ?? hostname;
  }
}
