# The Linux hosts that the tests set up in the app (see TestHost), each a container that runs
# systemd, as a host does, with OpenSSH's server, through which its user, dev, logs in and
# runs the app's command, with sudo. HostImages builds each target below, as the image of its
# name, and puts the files that this copies beside it.
FROM ubuntu:24.04 AS test-host
# git and python3 are the user's own tools: git for a project, and python3 for what a test
# has listen on a port.
RUN apt-get update \
    && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
        ca-certificates curl dbus git iproute2 iptables libpam-systemd openssh-server procps python3 sudo systemd systemd-sysv \
    && rm -rf /var/lib/apt/lists/*
# dev is the host's first user, whose ID is 1000, as whoever installs a host gets. The image comes
# with a user of its own that has it.
RUN userdel --remove ubuntu \
    && useradd --create-home --shell /bin/bash dev \
    && echo 'dev ALL=(ALL) NOPASSWD: ALL' >/etc/sudoers.d/dev
# The mock internet's certificate authority, which the host trusts beside those it comes
# with, so curl, Docker and claude reach its sites as they do the real ones.
COPY authority.crt /usr/local/share/ca-certificates/test-authority.crt
RUN update-ca-certificates
COPY --chown=dev:dev user-key.pub /home/dev/.ssh/authorized_keys
STOPSIGNAL SIGRTMIN+3
CMD ["/sbin/init"]

# One with Docker installed and running, for the app's container.
FROM test-host AS test-docker-host
RUN apt-get update \
    && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends docker.io \
    && rm -rf /var/lib/apt/lists/*
