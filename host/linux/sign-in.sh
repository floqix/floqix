# Tells the app whether Claude Code is signed in on the host, which claude auth status says
# with its exit code, and whether it's in ~/.local/bin, which the PATH of a terminal that's
# already open there may not have yet.
if run claude auth status; then tell signed-in; fi
if [ -x ~/.local/bin/claude ]; then tell local-bin; fi
