# The container that runs on a host, the machine that a project's sessions run on:
# Debian, with Claude Code, git, and the host server, which runs claude for the app and
# keeps it running while the app is away. It builds from this folder. CLAUDE.md, beside
# this file, says how to build it, start it and sign Claude in.
FROM debian:trixie-slim

# Claude Code from Anthropic's signed apt repository, on its stable channel. The build
# stops unless the repository's key has the fingerprint Anthropic publishes at
# https://code.claude.com/docs/en/setup#install-with-linux-package-managers.
# tini, the container's first process, passes docker stop's signal on to the host server,
# which ends each claude before it goes, and reaps the processes that claude's commands
# leave behind. libatomic1 is for Node, and sudo for Claude to install more with (see below
# for both). openssh-server is the container's own SSH server, through which the app reaches
# the host server from another machine (see sshd_config): its package generates host keys
# as it installs, which are removed, as the server generates its own in the floqix-server
# volume, and every container from the image would share them.
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl git gpg libatomic1 openssh-server sudo tini \
    && rm -f /etc/ssh/ssh_host_* \
    && install -d -m 0755 /etc/apt/keyrings \
    && curl -fsSL https://downloads.claude.ai/keys/claude-code.asc -o /etc/apt/keyrings/claude-code.asc \
    && test "$(gpg --show-keys --with-colons /etc/apt/keyrings/claude-code.asc \
        | awk -F: '$1 == "pub" { key = 1 } $1 == "fpr" && key { print $10; key = 0 }')" \
        = 31DDDE24DDFAB679F42D7BD2BAA929FF1A7ECACE \
    && rm -rf /root/.gnupg \
    && echo 'deb [signed-by=/etc/apt/keyrings/claude-code.asc] https://downloads.claude.ai/claude-code/apt/stable stable main' \
        > /etc/apt/sources.list.d/claude-code.list \
    && apt-get update \
    && apt-get install -y --no-install-recommends claude-code \
    && rm -rf /var/lib/apt/lists/*

# Node, which runs the host server: the program alone, from Docker's official Node image
# for the same Debian release, which has the libraries it was built against. All but one
# are in Debian's slim image too, and libatomic1, the one that isn't, is installed above.
# Node runs the server's TypeScript as it is, removing the types as it loads each file.
COPY --from=node:26-trixie-slim /usr/local/bin/node /usr/local/bin/node

# Claude Code deletes a session's history 30 days after its last use, and a session on a
# host can wait longer than that to be picked up again, so keep it ten years. A managed
# settings file applies to every claude in the container, whatever its own settings say.
RUN install -d /etc/claude-code \
    && echo '{ "cleanupPeriodDays": 3650 }' > /etc/claude-code/managed-settings.json

# claude runs as a user of its own, as it refuses --dangerously-skip-permissions as root,
# and so does the host server, which starts it. Their folders are made here, owned by it,
# so the volumes mounted on them are too: its home folder, with what's kept there, such as
# git's settings, and in it ~/.claude, Claude Code's own folder, with the sign-in, the
# settings and every session's history, in a volume of its own, as containers from before
# had only that one; /workspace, for the projects' folders; and /var/lib/host-server, the
# host server's record of each claude it runs. A new volume on the home folder starts
# with what the image has there. CLAUDE_CONFIG_DIR names ~/.claude, so claude keeps
# .claude.json in it too. LANG has the commands claude runs read and write UTF-8.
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
        > /etc/claude-code/CLAUDE.md

# The host server, as the host-server command: host-server serves, as the container's
# main program, under tini, and host-server connect is how the app reaches it, through
# the SSH server or docker exec -i. host-server setup starts the container on a host, from
# the app's command. It needs no packages, so only its package.json, which says its files
# are ES modules, and its src/ come in, with its tests, which can run here too.
COPY package.json /opt/host-server/
COPY src/ /opt/host-server/src/
RUN printf '#!/bin/sh\nexec node /opt/host-server/src/main.ts "$@"\n' > /usr/local/bin/host-server \
    && chmod 755 /usr/local/bin/host-server

# What claude runs as its browser as the app signs it in, as the container has none: it
# hands the page to the host server, which has the app open it (see src/openedLink.ts). A
# program of its own, as claude takes a browser's name alone, with no arguments.
RUN printf '#!/bin/sh\nexec host-server open-link "$1"\n' > /usr/local/bin/host-server-browser \
    && chmod 755 /usr/local/bin/host-server-browser

# The SSH server's config, which the host server runs it with, as claude, on port 2222,
# once an app's key is authorized. host-server setup publishes the port on the host.
COPY sshd_config /etc/floqix/sshd_config
EXPOSE 2222

ENV CLAUDE_CONFIG_DIR=/home/claude/.claude \
    LANG=C.UTF-8
USER claude
WORKDIR /workspace

# What docker run is given after the image goes to host-server, so the app's command runs
# setup with no more than `ghcr.io/floqix/floqix setup "<key>"`, and given nothing, it
# serves.
ENTRYPOINT ["tini", "--", "host-server"]
