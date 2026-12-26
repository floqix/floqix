# toolbox

A container for testing, building and checking the host server and its image the same way on any machine that has Docker: Linux, with Node and the Docker CLI. `compose.yaml` mounts the host folder, `app/host/`, into it, at `/host`, and this machine's Docker socket, so the images it builds and the containers it starts are this machine's, beside the toolbox rather than inside it. `Dockerfile` builds it from Docker's official Node and Docker images, with nothing from apt.

## Running it

From the repository's folder, with Docker running:

```sh
docker compose -f app/host/toolbox/compose.yaml run --rm toolbox <command>
```

Its commands are the host server's npm scripts (see `app/host/package.json`), and without one it lists them:

- `test`: the host server's tests, on Linux, where it runs, so with the tests Windows skips. The toolbox has no `ssh-keygen`, git or curl, so the tests that need one of them skip here, and `check` runs them in the host's container.
- `typecheck`: the host server's type check.
- `build`: the host's image, as `floqix`.
- `check`: builds the host's image under a name of its own and checks it end to end (see "Checking a change" in `app/host/CLAUDE.md`). `check -- --clean` removes what a check that was killed left behind.

Each run first installs the host server's packages for Linux, in place of the ones in `app/host/node_modules`, which are this machine's: they go into an anonymous volume, which `--rm` removes with the run's container. npm's cache stays in the volume `floqix-toolbox_npm-cache`, so that takes about a second.

## Keep in mind

- Nothing here is in the host's image, so `.github/workflows/host-image.yml` leaves this folder out of the changes that publish one.
- What the toolbox runs with Docker runs on this machine's Docker daemon, which can't see the toolbox's own folders: a path such as `/host` in `docker run -v` would be one on the machine itself, not the host folder. So `app/host/scripts/container/check.ts` gives the containers it starts volumes, never bind mounts. `docker build` is fine, as the CLI sends the daemon the build context.
- Anything that runs in the toolbox can do whatever this machine's Docker daemon can, through the socket `compose.yaml` mounts.
- The first run builds the toolbox's image, `floqix-toolbox`. After a change to `Dockerfile`, add `--build` after `run` to rebuild it.
- To remove it from a machine: `docker image rm floqix-toolbox` and `docker volume rm floqix-toolbox_npm-cache`.
