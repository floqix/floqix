# The container that runs on a host, another computer that a project's sessions run on:
# Debian, with Claude Code, git, and the host server, which runs claude for the app and
# keeps it running while the app is away. It builds from this folder. CLAUDE.md, beside
# this file, says how to build it, start it and sign Claude in.
FROM debian:trixie-slim

# Claude Code from Anthropic's signed apt repository, on its stable channel. The build
# stops unless the repository's key has the fingerprint Anthropic publishes at
# https://code.claude.com/docs/en/setup#install-with-linux-package-managers.
# tini, the container's first process, passes docker stop's signal on to the host server,
# which ends each claude before it goes, and reaps the processes that claude's commands
# leave behind. libatomic1 is for Node (see below).
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl git gpg libatomic1 tini \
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
# settings file applies to every claude in the container, and claude can't change it.
RUN install -d /etc/claude-code \
    && echo '{ "cleanupPeriodDays": 3650 }' > /etc/claude-code/managed-settings.json

# claude runs as a user of its own, as it refuses --dangerously-skip-permissions as root,
# and so does the host server, which starts it. Their folders are made here, owned by it,
# so the volumes mounted on them are too: ~/.claude, Claude Code's own folder, with the
# sign-in, the settings and every session's history; /workspace, for the projects'
# folders; and /var/lib/host-server, the host server's record of each claude it runs.
# CLAUDE_CONFIG_DIR names ~/.claude, so claude keeps .claude.json in it too, rather than
# in the home folder, outside the volume. LANG has the commands claude runs read and write
# UTF-8.
RUN useradd --create-home --shell /bin/bash --uid 1000 claude \
    && install -d -o claude -g claude /home/claude/.claude /workspace /var/lib/host-server

# The host server, as the host-server command: host-server serves, as the container's
# main program, under tini, and host-server connect is how the app reaches it, through
# docker exec -i. It needs no packages, so only its package.json, which says its files
# are ES modules, and its src/ come in, with its tests, which can run here too.
COPY package.json /opt/host-server/
COPY src/ /opt/host-server/src/
RUN printf '#!/bin/sh\nexec node /opt/host-server/src/main.ts "$@"\n' > /usr/local/bin/host-server \
    && chmod 755 /usr/local/bin/host-server

ENV CLAUDE_CONFIG_DIR=/home/claude/.claude \
    LANG=C.UTF-8
USER claude
WORKDIR /workspace

ENTRYPOINT ["tini", "--"]
CMD ["host-server"]
