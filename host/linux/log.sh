# Shows the state of the host server's service, and the end of its log.
run systemctl --user --no-pager --lines=15 status floqix.service || true
