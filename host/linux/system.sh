# Checks that a Linux host can run Claude for the app, and gives the app its architecture
# and operating system.
run uname -sm
case $(uname -m) in
  x86_64) tell arch x64 ;;
  aarch64) tell arch arm64 ;;
  *) stop "Claude Code needs an x86-64 or ARM64 processor, and this host's architecture is $(uname -m)." ;;
esac

os=$( (. /etc/os-release && echo "${NAME:-Linux}${VERSION_ID:+ $VERSION_ID}") 2>/dev/null || echo Linux)
echo "$os"
tell os "$os"

missing=
for tool in bash curl tar gzip sha256sum; do
  command -v "$tool" >/dev/null || missing="$missing $tool"
done
[ -z "$missing" ] || stop "This host is missing:$missing. Install that, then try again."

# The user's own systemd instance, which keeps the host server running.
show 'systemctl --user is-system-running'
state=$(systemctl --user is-system-running 2>&1 || true)
echo "$state"
case $state in
  running | degraded | starting | initializing) ;;
  *) stop "systemd runs no user services for $(id -un) on this host." ;;
esac
