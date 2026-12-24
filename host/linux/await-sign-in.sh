# Waits until Claude Code is signed in on the host, checking every 5 seconds, and tells the
# app once it is. The app stays connected meanwhile, rather than connect for each check, as
# some firewalls limit how many connections one machine makes.
until claude auth status >/dev/null 2>&1; do
  # Fails once the app has gone, which ends this.
  echo waiting
  sleep 5
done
tell signed-in
