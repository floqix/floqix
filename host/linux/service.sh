# Runs the host server as a systemd service of the user's, now and at each boot: action is
# start, which leaves one that's running as it is, or restart.
mkdir -p ~/.config/systemd/user
run cp .floqix/server/linux/floqix.service .config/systemd/user/floqix.service
run systemctl --user daemon-reload
run systemctl --user enable floqix.service
run systemctl --user "$action" floqix.service
