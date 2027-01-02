# Run Claude Code in a Docker container

Floqix can run Claude Code in a container, on your local machine or on another one. Claude gets the container's files and none of the machine's folders.

## What you need

- [x] **Docker.** Running, and your user has to be able to use it. On another Linux machine, Floqix's command installs it for you.
- [x] **Claude account.** To sign in with in the container, which has its own sign-in. You can [use an API key](../containers-and-ssh-hosts.md#claudes-sign-in-on-a-host) instead.

Each machine has at most one Floqix container, named `floqix`. All your projects there share it, with its files and its sign-in to Claude.

## Start a container on your local machine

There's nothing to run in a terminal, and no port opens.

1. ### Add a container

   Click **+** beside **Projects** in the sidebar, then **Add a container or host**, then **Container**.

   ![The dialog Add a container or host, with Container and SSH host, and what each means for Claude.](../../images/add-host-container.webp)

2. ### Enter localhost as the address

   Floqix downloads the image, about 130 MB, starts the container, and installs Claude Code in it.

   ![The Add a container dialog, with localhost as the address, and port 2222. Under them, the container is starting.](../../images/container-starting.webp)

3. ### Sign Claude in

   Click **Sign in with your browser** and sign in on Claude's own page.

   ![The last step in the Add a container dialog, Sign Claude in, with the buttons Sign in with your browser and Use a code instead.](../../images/container-sign-in.webp)

4. ### Create a project in the container

   Click **New project on localhost** and enter a name. Keep the folder `/home/claude` or enter another one that's in the container already.

   ![The New project dialog for the container, with a name and the folder /home/claude filled in. Under it, Floqix says which folders stay when the container is recreated.](../../images/container-project.webp)

5. ### Start a session

   The project's own page opens. Click **New session** there.

   ![The top of the project's own page, with its name, its folder in the container, and the button New session.](../../images/container-new-session.webp)

6. ### Have Claude clone your repository

   Your code isn't in the container yet, so ask Claude to clone it. For a private repository on GitHub, Claude can run `gh auth login --web` and give you the code to enter.

   ![A session in the container, where Claude has cloned a repository and run its tests.](../../images/container-session.webp)

## Use a container on another machine

The machine can run Linux, macOS, or Windows, on x86-64 or ARM64, though so far Floqix is tested only with Linux machines here. It has to allow inbound connections from your laptop on TCP port 2222, or on another one that you enter.

1. ### Start Docker Desktop there, on macOS or Windows

   On Linux, skip this: the command installs Docker if it isn't there.

2. ### Add a container with the machine's address

   Click **+** beside **Projects**, then **Add a container or host**, then **Container**, and enter the machine's hostname or IP address.

3. ### Run the command on that machine

   Choose its operating system above the command, click **Copy**, and run it there. Floqix connects by itself once the container is up.

   ![The command in the Add a container dialog. Above it are its two versions, for Linux and for macOS or Windows, and the button Copy.](../../images/container-command.webp)

4. ### Sign Claude in and create a project

   This is the same as on your local machine.

The command is one `docker run`. It runs as root with Docker's socket, to start the container and authorize the key that Floqix connects with. The container that Claude works in doesn't get the socket.

## What Claude has in the container

| What | What that means |
| --- | --- |
| **Files** | Those in the container and none of the machine's folders. What comes from your laptop is the images you attach and the [copies of your skills, MCP servers, and plugins](../skills-mcp-servers-and-plugins.md#what-floqix-copies) in each project, with your MCP servers' tokens. |
| **Tools** | Git, the GitHub CLI, and Node.js without npm, on Debian. |
| **Rights** | `sudo` with no password, so Claude can install what else a project needs. |
| **Network** | All that the machine can reach, with no restrictions. |
| **Ports** | None are published for what Claude runs, so you can't open a dev server in the container at `localhost`. |

## What the container keeps

Docker volumes keep `/home/claude`, `/workspace`, and Claude's sign-in and history.

> [!WARNING]
> Everything else is lost when the container is recreated, such as what Claude installed with `sudo`. On your local machine, updating the container recreates it. On another machine, so does running the command again, if there's a newer image or you've changed the port.

Claude Code updates itself to its latest stable version each time the container starts.

## If the container doesn't start

### Docker isn't installed

Install Docker Desktop, or Docker Engine on Linux, and start it. If Floqix doesn't go on by itself then, close it and open it again.

### Docker isn't running

Start it, such as by opening Docker Desktop, and Floqix goes on by itself.

### Your user isn't allowed to use Docker

Add your user to the `docker` group, as [Docker's steps for Linux](https://docs.docker.com/engine/install/linux-postinstall/) say, then log out and back in.

### The container's image didn't download

Check your internet connection. If Floqix says that Docker's disk is full, make some room on it. Then click **Try again**.

### The container is from an older version of Floqix

Remove it with `docker rm -f floqix`, then click **Try again**. Floqix starts a new one, with your projects and sign-ins still in it. If the container is from a newer version instead, update Floqix.

### Still no answer

This is about a container on another machine. If the command has finished there, allow inbound connections on port 2222 in the machine's firewall, and check the address.

## Remove the container

First remove it in Floqix: open **Hosts**, click the container, then click **Remove host**. That also deletes its projects and sessions in Floqix and ends what Claude is doing there.

Then run this on the machine that has the container. On Linux, put `sudo` in front if your user isn't in the `docker` group.

```sh On the container's machine
docker rm -f floqix
```

Its volumes stay, so a new container starts with the same files and sign-in. To delete those too:

```sh On the container's machine
docker volume rm floqix-home floqix-claude floqix-workspace floqix-server
```
