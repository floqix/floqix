#!/bin/sh
# Packs the host server for an SSH host, as the file given, a .tar.gz, which site/host.sh
# downloads and install.sh installs. It holds the server's source, without the tests, its SSH
# server's config and the files beside this one, each at its path in app/host/. With them are
# version, the version given, which the host server tells the app and which the image built
# from the same files has too, and build, a hash of them all, which tells one version from
# another. The website's workflow publishes it (.github/workflows/website.yml). Packed without
# a version, as to check it, the server has none.
#
#   sh app/host/packaging/ssh-host/pack.sh <file> [<version>]
set -eu
out=$(realpath "$1")
cd "$(dirname "$0")/../.."
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir "$work/packaging"
cp -R package.json sshd_config src "$work"
cp -R packaging/ssh-host "$work/packaging"
cd "$work"
rm packaging/ssh-host/pack.sh
printf '%s' "${2:-}" >version
find src -name '*.test.ts' -delete
# A checkout on Windows gives them Windows' line endings, which a shell doesn't take.
find . -type f -exec sed -i 's/\r$//' {} +
find . -type f | LC_ALL=C sort | xargs sha256sum | sha256sum | cut -d ' ' -f 1 >"$work.build"
mv "$work.build" build
# The shell opens the file, as tar takes a name with a colon in it, such as Windows' C:/, for
# one on another machine.
tar --owner=0 --group=0 -cz package.json sshd_config src packaging version build >"$out"
