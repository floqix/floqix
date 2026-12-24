# toolbox

A container for testing, building and checking the rest of the repository the same way on any machine that has Docker: Linux, with Node and the Docker CLI. `compose.yaml` mounts the repository into it, at `/repo`, and this machine's Docker socket, so the images it builds and the containers it starts are this machine's, beside the toolbox rather than inside it. `Dockerfile` builds it from Docker's official Node and Docker images, with nothing from apt.

## Running it

From the repository's folder, with Docker running:

```sh
docker compose -f toolbox/compose.yaml run --rm toolbox <command>
```

Its commands are the host server's npm scripts (see `host/package.json`), and without one it lists them:

- `test`: the host server's tests, on Linux, where it runs, so with the tests Windows skips. The toolbox has no `ssh-keygen` and no git, so the tests that need either skip here, and `check` runs them in the host's container.
- `typecheck`: the host server's type check.
- `build`: the host's image, as `floqix`.
- `check`: builds the host's image under a name of its own and checks it end to end (see "Checking a change" in `host/CLAUDE.md`). `check -- --clean` removes what a check that was killed left behind.

Each run first installs the host server's packages for Linux, in place of the repository's `host/node_modules`, which holds this machine's: they go into an anonymous volume, which `--rm` removes with the run's container. npm's cache stays in the volume `floqix-toolbox_npm-cache`, so that takes about a second.

## Keep in mind

- What the toolbox runs with Docker runs on this machine's Docker daemon, which can't see the toolbox's own folders: a path such as `/repo` in `docker run -v` would be one on the machine itself, not the repository. So `host/scripts/check.ts` gives the containers it starts volumes, never bind mounts. `docker build` is fine, as the CLI sends the daemon the build context.
- Anything that runs in the toolbox can do whatever this machine's Docker daemon can, through the socket `compose.yaml` mounts.
- The first run builds the toolbox's image, `floqix-toolbox`. After a change to `Dockerfile`, add `--build` after `run` to rebuild it.
- To remove it from a machine: `docker image rm floqix-toolbox` and `docker volume rm floqix-toolbox_npm-cache`.
