# Runs the host server as a systemd service of the user's, now and at each boot: action is
# start, which leaves one that's running as it is, or restart. It waits, for half a minute
# at most, until the server has made its socket, so the app needn't connect to ask.
mkdir -p ~/.config/systemd/user
run cp .floqix/server/linux/floqix.service .config/systemd/user/floqix.service
run systemctl --user daemon-reload
run systemctl --user enable floqix.service
run systemctl --user "$action" floqix.service
waited=0
until [ -S "$XDG_RUNTIME_DIR/floqix.sock" ] || [ "$waited" = 30 ]; do
  sleep 1
  waited=$((waited + 1))
done
