# Installs the Node.js that runs the host server, version, in ~/.floqix/node, unless it's
# there already: nodejs.org's build for the host's architecture, arch, whose checksum has to
# be sha256.
umask 077
cd ~/.floqix
if [ "$(node/bin/node --version 2>/dev/null || true)" = "v$version" ]; then
  run node/bin/node --version
  tell found
  exit
fi

name=node-v$version-linux-$arch
# What an interrupted download left goes first.
rm -rf ./node.*
work=$(mktemp -d ./node.XXXXXX)
trap 'rm -rf "$work"' EXIT
run curl -fL --progress-bar -o "$work/$name.tar.gz" "https://nodejs.org/dist/v$version/$name.tar.gz"
run sha256sum "$work/$name.tar.gz"
[ "$(sha256sum "$work/$name.tar.gz" | cut -d ' ' -f 1)" = "$sha256" ] ||
  stop "The checksum of the downloaded Node.js $version doesn't match the one nodejs.org published."
run tar -xzf "$work/$name.tar.gz" -C "$work" "$name/bin/node" "$name/LICENSE"
run "$work/$name/bin/node" --version
rm -rf node
mv "$work/$name" node
