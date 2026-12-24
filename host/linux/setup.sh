# What each script beside this one starts with, as the app sends it to a Linux host it sets
# up (see "On a Linux host" in host/CLAUDE.md). The app shows what a script prints, and
# parses it: a line that starts with "floqix$ " is a command it ran, one that starts with
# "floqix: " gives the app a value, by name, and a script that fails says why on the last
# line of its standard error.
set -eu
XDG_RUNTIME_DIR=/run/user/$(id -u)
export XDG_RUNTIME_DIR

# Runs a command, showing it first.
run() {
  show "$*"
  "$@"
}

# Shows a command that's run another way than it reads.
show() {
  printf 'floqix$ %s\n' "$1"
}

# Gives the app a value, by name, or a name alone.
tell() {
  printf 'floqix: %s\n' "$*"
}

# Prints why the script can't go on, and exits.
stop() {
  echo "$1" >&2
  exit 1
}

# Claude Code, run with the environment of the user's own terminal.
claude() {
  ~/.floqix/bin/floqix run claude "$@"
}
