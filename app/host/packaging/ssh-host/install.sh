#!/bin/sh
# Installs Floqix's host server on an SSH host, for the user who runs this, from the files this
# one is among, and has it set the host up (see "On an SSH host" in app/host/CLAUDE.md, in
# Floqix's repository). site/host.sh runs it as that user, from the files it downloaded:
#
#   echo <code> | FLOQIX_PORT=<port> sh ~/.floqix/server.new/packaging/ssh-host/install.sh '<public key>'
#
# All of it goes in ~/.floqix: the server's files, and a Node.js of its own to run them, from
# nodejs.org. It can run again, which updates both. The rest, such as starting the server and
# authorizing the key, is the host server's own setup, as in the container.
#
# Without a key, it installs them for a server that runs already, which updates itself so: it
# runs this from the files of a newer version, and restarts once this is done (see "Updating
# itself" there).
set -eu
umask 077
files=$(cd "$(dirname "$0")/../.." && pwd)
cd ~/.floqix

# The Node.js it runs on, with the SHA-256 checksums that nodejs.org published for it.
NODE_VERSION=24.24.0
NODE_SHA256_X64=dde10a3a9dc4b3a942ecd0aef322dd9ed3ad869eebe7988cfba8101efd6ea937
NODE_SHA256_ARM64=b6f6681e3560e4d61ffbcd6686e25640624276f4b6b28015647bbeee0fb9a5a8

# What it says when something doesn't fit on the disk.
DISK_FULL="This host's disk is full. Make some room on it, then try again."

# Prints why it can't go on, to stderr, and exits.
stop() {
  echo "Floqix: $1" >&2
  exit 1
}

# Installs that Node.js in ~/.floqix/node, unless it's there already.
install_node() {
  if [ "$(node/bin/node --version 2>/dev/null || true)" = "v$NODE_VERSION" ]; then return; fi
  case $(uname -m) in
    x86_64) arch=x64 sha256=$NODE_SHA256_X64 ;;
    aarch64) arch=arm64 sha256=$NODE_SHA256_ARM64 ;;
    *) stop "Claude Code needs an x86-64 or ARM64 processor, and this host's architecture is $(uname -m)." ;;
  esac
  name=node-v$NODE_VERSION-linux-$arch
  # What an interrupted download left goes first.
  rm -rf ./node.*
  work=$(mktemp -d ./node.XXXXXX)
  trap 'rm -rf "$work"' EXIT
  echo "Downloading Node.js $NODE_VERSION…"
  curl -fL --progress-bar -o "$work/node.tar.gz" "https://nodejs.org/dist/v$NODE_VERSION/$name.tar.gz" </dev/null || {
    # What curl exits with when it can't write what it downloads.
    [ $? != 23 ] || stop "$DISK_FULL"
    stop "Node.js didn't download from nodejs.org. Check this host's internet connection, then try again."
  }
  [ "$(sha256sum "$work/node.tar.gz" | cut -d ' ' -f 1)" = "$sha256" ] ||
    stop "The checksum of the downloaded Node.js $NODE_VERSION doesn't match the one nodejs.org published."
  tar -xzf "$work/node.tar.gz" -C "$work" "$name/bin/node" "$name/LICENSE" || stop "$DISK_FULL"
  "$work/$name/bin/node" --version >/dev/null || stop "Node.js $NODE_VERSION doesn't run on this host."
  rm -rf node
  mv "$work/$name" node
  # The trap doesn't run once `exec` has replaced this shell.
  rm -rf "$work"
  trap - EXIT
}

# Puts the server's files in place of those from before, with the command that runs it and
# claude's browser in ~/.floqix/bin, unless the same version of them is there already. They're
# all copied before any of those there go, so a copy that fails, as on a full disk, changes
# nothing.
install_server() {
  if [ -x bin/floqix ] && [ "$(cat "$files/build")" = "$(cat server/build 2>/dev/null)" ]; then return; fi
  echo 'Installing the Floqix server…'
  rm -rf server.next
  cp -R "$files" server.next || stop "$DISK_FULL"
  mkdir -p bin
  install -m 700 server.next/packaging/ssh-host/floqix server.next/packaging/ssh-host/floqix-browser bin
  rm -rf server
  mv server.next server
}

# Everything runs from here, called on the last line, as this file goes as it runs, with the
# files that site/host.sh downloaded.
main() {
  install_node
  install_server
  rm -rf server.new
  if [ $# = 0 ]; then exec bin/floqix install-service; fi
  exec bin/floqix setup "$1"
}

main "$@"
