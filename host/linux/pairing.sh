# Reads the pairing code that the app's command wrote here (see site/host.sh), and the user
# the app runs its commands as.
[ -f ~/.floqix/pairing ] || stop "The app's command hasn't run on this host yet."
run cat .floqix/pairing
tell code "$(cat ~/.floqix/pairing)"
tell user "$(id -un)"
