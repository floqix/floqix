#!/bin/sh
# Installs Floqix's host server in its container, in place of the version that's there, from
# the files this one is among. The host server runs it, from those of a newer version that it
# has downloaded, to update itself, and then restarts (see "Updating itself" in
# app/host/CLAUDE.md, in Floqix's repository):
#
#   sh <files>/packaging/container/install.sh
#
# The rest of the container, such as its Node and Debian's packages, stays as its image has it.
# So a version that needs a newer image has to look for what it needs here, and stop without
# it, as the app then shows the command that recreates the container from the latest one.
set -eu
files=$(cd "$(dirname "$0")/../.." && pwd)

# The files are root's, as those in the image are. They're all copied before any of those
# there go, so a copy that fails, as on a full disk, changes nothing.
sudo -n sh -euc '
  rm -rf /opt/host-server.new
  cp -R "$1" /opt/host-server.new
  chmod -R u=rwX,go=rX /opt/host-server.new
  cp /opt/host-server.new/sshd_config /etc/floqix/sshd_config
  rm -rf /opt/host-server
  mv /opt/host-server.new /opt/host-server
' sh "$files"
