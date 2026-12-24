# Installs the host server in ~/.floqix/server, and the command that runs it in
# ~/.floqix/bin, unless the same version of it (build) is there already. The app sends its
# files on standard input, as JSON: each file's text, by its path.
umask 077
cd ~/.floqix

# Tells the app when the server that's running started before its files were installed, by
# its socket, which it makes as it starts: it runs the old ones until it restarts.
tell_outdated() {
  if [ -n "$(find server/build -newer "$XDG_RUNTIME_DIR/floqix.sock" 2>/dev/null)" ]; then tell outdated; fi
}

if [ "$(cat server/build 2>/dev/null || true)" = "$build" ]; then
  tell found
  tell_outdated
  exit
fi

rm -rf server.new
node/bin/node -e '
  const fs = require("node:fs");
  const path = require("node:path");
  try {
    const files = JSON.parse(fs.readFileSync(0, "utf8"));
    for (const [name, text] of Object.entries(files)) {
      const file = path.join("server.new", name);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, text);
    }
    console.log(`Wrote ${Object.keys(files).length} files to ~/.floqix/server`);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
'
printf '%s' "$build" >server.new/build
rm -rf server
mv server.new server
mkdir -p bin
install -m 700 server/linux/floqix bin/floqix
tell_outdated
