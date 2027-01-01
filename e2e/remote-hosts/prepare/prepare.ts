// Gets the runner ready for the tests of remote hosts, once, before they start: the mock
// internet's certificates, the hosts' images, and what this checkout has the mock internet
// publish, the app's container's image and the host server for SSH hosts (see PreparedFiles).
// It changes the runner's Docker, so like the tests, it runs on GitHub's runners alone (see
// ThrowawayMachine).
import fs from 'node:fs';
import { PreparedFiles } from '../lib/preparedFiles.ts';
import { ThrowawayMachine } from '../lib/throwawayMachine.ts';
import { Certificates } from './certificates/certificates.ts';
import { ContainerImage } from './container-image/containerImage.ts';
import { HostImages } from './host-images/hostImages.ts';
import { HostServerArchive } from './host-server-archive/hostServerArchive.ts';

ThrowawayMachine.check();
fs.rmSync(PreparedFiles.FOLDER, { recursive: true, force: true });
fs.mkdirSync(PreparedFiles.FOLDER, { recursive: true });
await Certificates.issue();
await Promise.all([HostImages.build(), ContainerImage.build(), HostServerArchive.pack()]);
