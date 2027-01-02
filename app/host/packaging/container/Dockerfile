# The container that runs on a host, the machine that a project's sessions run on:
# Debian, with git, the GitHub CLI, and the host server, which runs claude for the app and keeps it
# running while the app is away. As the user asked, Claude Code itself isn't in the image:
# the app has the host server install it in the container, with Anthropic's own installer,
# before it signs Claude in (see "Installing Claude Code" in app/host/CLAUDE.md, which also says
# how to build the image and start it). It builds from the host folder, app/host/, whose files
# an SSH host gets too, so each path it copies from is one there.
FROM debian:trixie-slim

# curl and zstd are for Anthropic's installer of Claude Code, which downloads with curl, and
# with zstd, a compressed file of less than half the size.
# tini, the container's first process, passes docker stop's signal on to the host server,
# which ends each claude before it goes, and reaps the processes that claude's commands
# leave behind. libatomic1 is for Node, and sudo for Claude to install more with (see below
# for both). openssh-server is the container's own SSH server, through which the app reaches
# the host server from another machine (see sshd_config): its package generates host keys
# as it installs, which are removed, as the server generates its own in the floqix-server
# volume, and every container from the image would share them.
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl git libatomic1 openssh-server sudo tini zstd \
    && rm -f /etc/ssh/ssh_host_* \
    && rm -rf /var/lib/apt/lists/*

# The GitHub CLI, gh, for Claude to open pull requests and sign in to GitHub with. It comes
# from GitHub's own package repository rather than Debian's, whose gh is too old to sign in
# (its device sign-in fails with slow_down), and the repository stays listed, so
# apt-get upgrade in the container brings the latest gh too.
RUN curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg -o /usr/share/keyrings/githubcli-archive-keyring.gpg \
    && echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" > /etc/apt/sources.list.d/github-cli.list \
    && apt-get update \
    && apt-get install -y --no-install-recommends gh \
    && rm -rf /var/lib/apt/lists/*

# Node, which runs the host server: the program alone, from Docker's official Node image
# for the same Debian release, which has the libraries it was built against. All but one
# are in Debian's slim image too, and libatomic1, the one that isn't, is installed above.
# Node runs the server's TypeScript as it is, removing the types as it loads each file.
COPY --from=node:26-trixie-slim /usr/local/bin/node /usr/local/bin/node

# Claude Code deletes a session's history 30 days after its last use, and a session on a
# host can wait longer than that to be picked up again, so keep it ten years. It installs
# and updates from its stable release channel, about a week behind the latest release, as
# the installer reads this too. A managed settings file applies to every claude in the
# container, whatever its own settings say.
RUN install -d /etc/claude-code \
    && echo '{ "cleanupPeriodDays": 3650, "autoUpdatesChannel": "stable" }' > /etc/claude-code/managed-settings.json

# claude runs as a user of its own, as it refuses --dangerously-skip-permissions as root,
# and so does the host server, which starts it. Their folders are made here, owned by it,
# so the volumes mounted on them are too: its home folder, with what's kept there, such as
# Claude Code, which its installer puts in ~/.local, and git's settings, and in it
# ~/.claude, Claude Code's own folder, with the sign-in, the settings and every session's
# history, in a volume of its own, as containers from before had only that one; /workspace,
# for the projects' folders; and /var/lib/host-server, the host server's record of each
# claude it runs. A new volume on the home folder starts with what the image has there.
# CLAUDE_CONFIG_DIR names ~/.claude, so claude keeps .claude.json in it too. LANG has the
# commands claude runs read and write UTF-8.
#
# floqix is the user the app logs in as over SSH, as on an SSH host (see site/host.sh, in the
# repository). Here it's a second name for claude, with the same user ID, as the SSH server
# runs as claude, not root, and so can log in no other user. It comes after claude, so that
# the ID's name stays claude.
RUN useradd --create-home --shell /bin/bash --uid 1000 claude \
    && useradd --no-create-home --home-dir /home/claude --shell /bin/bash --non-unique --uid 1000 --gid claude floqix \
    && install -d -o claude -g claude /home/claude/.claude /workspace /var/lib/host-server

# As the user asked, Claude can install what a project needs: with sudo, the claude user
# runs any command as root, without a password, as it has none. That's root in the
# container alone, which has neither Docker's socket nor any right on the host that Docker
# doesn't give every container. A managed CLAUDE.md, which Claude Code loads in each
# session, tells every claude in the container, which would otherwise have to find out.
RUN echo 'claude ALL=(ALL:ALL) NOPASSWD: ALL' > /etc/sudoers.d/claude \
    && chmod 0440 /etc/sudoers.d/claude \
    && printf '%s\n' \
        '# The container you work in' \
        '' \
        '- You run as the user `claude`, which can run any command as root with `sudo`, without a password.' \
        '- Install what you need, such as a package with `sudo apt-get update && sudo apt-get install -y <package>`.' \
        '- Anything installed outside `/home/claude` and `/workspace` is gone once the container is recreated.' \
        '- If there is a folder mounted at `/home/claude/mount`, it is on the host: what you change or delete in it changes there too.' \
        > /etc/claude-code/CLAUDE.md

# The folder of the host's that the container can have mounted is at /home/claude/mount (see
# MountedFolder in src/host/container/), where its files keep the owner they have on the host,
# and git refuses a repository of another user's. The folder is one the user chose to give
# Claude, so git is told to trust those in it, at any depth, and the folder itself.
RUN git config --system --add safe.directory /home/claude/mount \
    && git config --system --add safe.directory '/home/claude/mount/*'

# The host server, as the host-server command: host-server serves, as the container's
# main program, under tini, and host-server connect is how the app reaches it, through
# the SSH server or docker exec -i. host-server setup starts the container on a host, from
# the app's command. It needs no packages, so only its package.json, which says its files
# are ES modules, and its src/ come in, with its tests, which can run here too. It runs on
# the image's own Node, whatever Node is installed in ~/.local/bin, which is first on PATH.
COPY package.json /opt/host-server/
COPY src/ /opt/host-server/src/
RUN printf '#!/bin/sh\nexec /usr/local/bin/node /opt/host-server/src/main.ts "$@"\n' > /usr/local/bin/host-server \
    && chmod 755 /usr/local/bin/host-server

# What claude runs as its browser as the app signs it in, as the container has none: it
# hands the page to the host server, which has the app open it (see
# src/command-handlers/open-link/openedLink.ts). A program of its own, as claude takes a
# browser's name alone, with no arguments.
RUN printf '#!/bin/sh\nexec host-server open-link "$1"\n' > /usr/local/bin/host-server-browser \
    && chmod 755 /usr/local/bin/host-server-browser

# The SSH server's config, which the host server runs it with, as claude, on port 2222,
# once an app's key is authorized. host-server setup publishes the port on the host.
COPY sshd_config /etc/floqix/sshd_config
EXPOSE 2222

# The image's version, such as 1.6.7, which .github/workflows/host-image.yml gives it, and
# the host server tells the app, for it to tell whether there's a newer one. Built anywhere
# else, it has none.
ARG HOST_SERVER_VERSION=

# ~/.local/bin is where Claude Code's installer puts claude, and where other tools
# installed for one user go. The host server updates Claude Code each time the container
# starts (see ClaudeCli.update in src/), as nothing in the image does.
ENV CLAUDE_CONFIG_DIR=/home/claude/.claude \
    LANG=C.UTF-8 \
    PATH=/home/claude/.local/bin:$PATH \
    HOST_SERVER_UPDATE_CLAUDE=1 \
    HOST_SERVER_VERSION=$HOST_SERVER_VERSION
USER claude
WORKDIR /workspace

# What docker run is given after the image goes to host-server, so the app's command runs
# setup with no more than `ghcr.io/floqix/floqix setup "<key>"`, and given nothing, it
# serves.
ENTRYPOINT ["tini", "--", "host-server"]
