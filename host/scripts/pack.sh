#!/bin/sh
# Packs the host server for an SSH host, as the file given, a .tar.gz, which site/host.sh
# downloads and linux/install.sh installs: its source, without the tests, its SSH server's
# config, what's in linux/, in version, the version given, the image's of the same files,
# which the host server tells the app, and in build, a hash of them all, which tells one
# version from another. The website's workflow publishes it (.github/workflows/website.yml).
# Packed without a version, as to check it, the server has none.
#
#   sh host/scripts/pack.sh <file> [<version>]
set -eu
out=$(realpath "$1")
cd "$(dirname "$0")/.."
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cp -R package.json sshd_config src linux "$work"
cd "$work"
printf '%s' "${2:-}" >version
find src -name '*.test.ts' -delete
# A checkout on Windows gives them Windows' line endings, which a shell doesn't take.
find . -type f -exec sed -i 's/\r$//' {} +
find . -type f | LC_ALL=C sort | xargs sha256sum | sha256sum | cut -d ' ' -f 1 >"$work.build"
mv "$work.build" build
tar --owner=0 --group=0 -czf "$out" package.json sshd_config src linux version build
