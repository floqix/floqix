# Run Claude Code in a Docker container

Floqix can run Claude Code in a container, on your local machine or on another one. Claude gets none of the machine's folders unless you mount one.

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

   Floqix downloads the image, about 130 MB, starts the container, and installs Claude Code in it. If your code is on this machine already, you can [mount its folder](#mount-a-folder-in-the-container) here too.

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

   Your code isn't in the container yet, so ask Claude to clone it. For a private repository on GitHub, Claude can run `gh auth login --web` and give you the code to enter. If you've mounted the folder with your code, you skip this.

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

## Mount a folder in the container

If your code is on the machine that the container runs on, Claude can work on it there. You choose the folder as you add the container.

1. ### Enter the folder's path

   In the **Add a container** dialog, open **Advanced** under the address. In **Folder to mount**, enter the folder's absolute path on that machine. If it isn't your local machine, the command that you run there then mounts the folder.

   ![The top of the Add a container dialog, with Advanced open and a folder to mount filled in. Under it, Floqix says that the folder is mounted in the container at /home/claude/mount.](../../images/container-mount-folder.webp)

2. ### Create a project in /home/claude/mount

   That's where the folder always is in the container. Once Claude is signed in, click **New project on *your machine***. As the project's folder, enter `/home/claude/mount` or a folder inside it.

   ![The New project dialog for the container, with a name and the folder /home/claude/mount filled in.](../../images/container-mount-project.webp)

| What | What that means |
| --- | --- |
| **How many** | One folder for each container. All your projects there can use it. |
| **What Claude can do** | Read, change, and delete what's in the folder, and so can anything that Claude runs there. So mount the folder with your code rather than your whole home folder. |
| **Where the folder is** | On the machine that the container runs on. A container on another machine can't have a folder of your laptop's. |
| **On Linux** | Claude works in the folder as user ID 1000, usually that of the machine's first user. To change files that belong to someone else, it may need `sudo`. |
| **Changing it later** | Add the container again with another folder, or with none. That [recreates the container](#what-the-container-keeps), which ends what Claude is doing there. Your projects and sessions stay. |

## What Claude has in the container

| What | What that means |
| --- | --- |
| **Files** | Those in the container and none of the machine's folders, unless you [mount one](#mount-a-folder-in-the-container). The only other files that come from your laptop are the images you attach and the [copies of your skills, MCP servers, and plugins](../skills-mcp-servers-and-plugins.md#what-floqix-copies) in each project, with your MCP servers' tokens. |
| **Tools** | Git, the GitHub CLI, and Node.js without npm, on Debian. |
| **Rights** | `sudo` with no password, so Claude can install what else a project needs. |
| **Network** | All that the machine can reach, with no restrictions. |
| **Ports** | None are published for what Claude runs, so you can't open a dev server in the container at `localhost`. |

## What the container keeps

Docker volumes keep `/home/claude`, `/workspace`, and Claude's sign-in and history. A [mounted folder](#mount-a-folder-in-the-container) is on the machine itself, so what's in it stays too.

> [!WARNING]
> Everything else is lost when the container is recreated, such as what Claude installed with `sudo`. On your local machine, updating the container recreates it, and so does changing the folder to mount. On another machine, so does running the command again, if there's a newer image, or you've changed the port or the folder.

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

### There's no folder at the path you entered

Create the folder, then click **Try again**, or enter another one under **Advanced**. On another machine, the command says so in the terminal, so run it again there. If that machine runs Windows, Docker creates an empty folder instead.

### Docker Desktop doesn't share the folder with containers

Add it in Docker Desktop's settings, under **Resources > File sharing**. Then click **Try again**, or on another machine, run the command again.

### The container doesn't have the folder mounted

The container was there before you entered the folder, and Docker can mount one only by recreating it. Click **Recreate the container** to do that, which ends what Claude is doing there. What Claude installed with `sudo` is lost. Your projects stay, and so do Claude's sign-in and history.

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

A folder that you've mounted stays on the machine either way.
