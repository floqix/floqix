// What a run of a check (check.ts, in container/ and in ssh-host/) makes in Docker, its image,
// containers and volumes: how they're named and labelled, so that they can be told from
// others, and removing them.
import { randomBytes } from 'node:crypto';
import { DockerCli } from './dockerCli.ts';

export class CheckResources {
  private static readonly LABEL = 'floqix.check';
  // What the name of each run starts with.
  private static readonly PREFIX = 'floqix-check-';

  // A name for a run, which no other has.
  static newName() {
    return `${CheckResources.PREFIX}${randomBytes(3).toString('hex')}`;
  }

  // The label of what the run named run makes.
  static labelOf(run: string) {
    return `${CheckResources.LABEL}=${run}`;
  }

  // Removes the containers, volumes and images of a check: those of the run named run, or
  // every check's. Those the check made are labelled for it, and those host-server setup
  // made, which it doesn't label, are named after it. Gives how many of each there were.
  static remove(run?: string) {
    const filter = ['--filter', `label=${run ? CheckResources.labelOf(run) : CheckResources.LABEL}`];
    const named = ['--filter', `name=${run ? `${run}-` : CheckResources.PREFIX}`];
    const containers = CheckResources.idsFrom(['ps', '-aq', ...filter], ['ps', '-aq', ...named]);
    if (containers.length > 0) DockerCli.run(['rm', '-f', ...containers], { mayFail: true });
    const volumes = CheckResources.idsFrom(['volume', 'ls', '-q', ...filter], ['volume', 'ls', '-q', ...named]);
    if (volumes.length > 0) DockerCli.run(['volume', 'rm', '-f', ...volumes], { mayFail: true });
    const images = CheckResources.idsFrom(['images', '-q', ...filter]);
    if (images.length > 0) DockerCli.run(['image', 'rm', '-f', ...images], { mayFail: true });
    return { containers: containers.length, volumes: volumes.length, images: images.length };
  }

  // The IDs that docker prints, run with each of commands in turn, each ID once.
  private static idsFrom(...commands: string[][]) {
    return [...new Set(commands.flatMap((args) => DockerCli.run(args).split(/\s+/).filter(Boolean)))];
  }
}
