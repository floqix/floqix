#!/bin/sh
# Sets this Linux host up for the Floqix app to connect to over SSH, so the app can install
# what it needs and run Claude Code here as you. Add a host, in the app, gives you the
# command that runs this, with a one-time pairing code and the app's public key in it:
#
#   echo <code> | sudo sh -c "$(curl -fsSL https://floqix.com/host.sh)" floqix '<public key>'
#
# It creates a system user for the app, floqix, so the app needs neither your username nor
# your password. The user has no password, authorizes only the public keys of the apps you
# run this for, and gets no terminal and no forwarding: every command an app runs through it
# runs as you, the user who ran sudo. The pairing code goes in your home directory, where
# only you can read it, for the app to verify that it reached this host.
#
# It installs nothing. To undo it, and end the connections of the apps you ran it for:
#
#   sudo loginctl terminate-user floqix
#   sudo userdel --force --remove floqix; sudo rm /etc/sudoers.d/floqix
#
# The notes on it are in site/CLAUDE.md, at https://github.com/floqix/floqix.
#
# -f keeps the shell from taking a * in the SSH server's configuration for file names, and
# LC_ALL has the shell, and what this runs, read and print the same in every language.
set -euf
LC_ALL=C
export LC_ALL

APP_USER=floqix
APP_USER_COMMENT='The Floqix app'
APP_HOME=/home/$APP_USER
APP_KEYS=$APP_HOME/.ssh/authorized_keys
SUDOERS=/etc/sudoers.d/$APP_USER

# Prints why it can't go on, on standard error, and exits.
stop() {
  echo "Floqix: $1" >&2
  exit 1
}

# Exits unless key and code are what the app's command gives, so nothing else reaches the
# floqix user's files.
check_command() {
  [ "$(id -u)" = 0 ] || stop 'Run the whole command, with its sudo.'
  case $key in
    *[!A-Za-z0-9+/=\ -]*) stop "The SSH key in the command isn't valid. Copy the command from Floqix again." ;;
    'ssh-ed25519 AAAA'*' floqix-app') ;;
    *) stop "The SSH key in the command isn't valid. Copy the command from Floqix again." ;;
  esac
  case $code in
    *[!0-9a-f]*) stop "The pairing code in the command isn't valid. Copy the command from Floqix again." ;;
  esac
  [ "${#code}" = 32 ] || stop "The pairing code in the command isn't valid. Copy the command from Floqix again."
}

# Exits unless this host can run Claude for the app: Linux, with systemd, which keeps the
# host server running, and an SSH server, which the app connects through. It prints how to
# install or start an SSH server rather than do it, as that opens this host to the network,
# which is for you to decide.
check_host() {
  [ "$(uname -s)" = Linux ] || stop 'An SSH host has to run Linux. In Floqix, add a container on this one instead.'
  [ -d /run/systemd/system ] || stop "This host doesn't run systemd, which Floqix needs. In Floqix, add a container on it instead."
  command -v sshd >/dev/null || [ -x /usr/sbin/sshd ] ||
    stop 'This host has no SSH server, which Floqix connects through. Install one, such as with "sudo apt install openssh-server" or "sudo dnf install openssh-server", then run the command again.'
  for unit in ssh.service ssh.socket sshd.service sshd.socket; do
    if systemctl --quiet is-active "$unit"; then return; fi
  done
  if systemctl cat ssh.service >/dev/null 2>&1; then unit=ssh; else unit=sshd; fi
  stop "The SSH server on this host isn't running. Start it with \"sudo systemctl enable --now $unit\", then run the command again."
}

# Creates the app's user, unless an earlier run did. Its password hash is one that no
# password matches, rather than a locked one, which some SSH servers refuse a user for.
create_app_user() {
  if id "$APP_USER" >/dev/null 2>&1; then
    [ "$(getent passwd "$APP_USER" | cut -d: -f5)" = "$APP_USER_COMMENT" ] || stop "This host already has a user named $APP_USER that Floqix didn't create."
    return
  fi
  useradd --system --create-home --home-dir "$APP_HOME" --shell /bin/sh --password '*' --comment "$APP_USER_COMMENT" "$APP_USER"
}

# Names you to sudo, in run_as: by your username, as someone else may get your user ID once
# your account is gone, or by that ID when your username has characters that sudo's rules
# would read as something else.
name_you_to_sudo() {
  case $user in
    [!a-z_]* | *[!A-Za-z0-9._-]*) run_as="#$(id -u "$user")" ;;
    *) run_as=$user ;;
  esac
}

# Lets the app's user run commands as you, and as no one else who hasn't run this too.
allow_running_as_you() {
  rule="$APP_USER ALL=($run_as) NOPASSWD: ALL"
  rules=$(mktemp)
  if [ -f "$SUDOERS" ]; then grep -vxF "$rule" "$SUDOERS" >"$rules" || true; fi
  echo "$rule" >>"$rules"
  visudo -cf "$rules" >/dev/null || stop "sudo rejected the rule for the $APP_USER user: $rule"
  install -m 440 "$rules" "$SUDOERS"
  rm -f "$rules"
}

# Authorizes the app's public key for its user, in place of the same key from an earlier
# run, to run the command the app sends as you, in your home directory, or with no command,
# to connect the app to the host server it installed there. The variables sudo sets go, as
# Claude Code's installer would otherwise take you for someone running it with sudo.
authorize_key() {
  group=$(id -g "$APP_USER")
  command='cd; unset SUDO_COMMAND SUDO_GID SUDO_HOME SUDO_UID SUDO_USER; ${SSH_ORIGINAL_COMMAND:-exec .floqix/bin/floqix connect}'
  run='exec sudo -n -H -u '"'$run_as'"' -- /bin/sh -c \"'"$command"'\"'
  install -d -m 700 -o "$APP_USER" -g "$group" "$APP_HOME/.ssh"
  # Made outside that directory, which is the app's user's own, so that nothing there can
  # have root write to another file.
  authorized=$(mktemp)
  if [ -f "$APP_KEYS" ]; then grep -vF "$key" "$APP_KEYS" >"$authorized" || true; fi
  printf '%s\n' "restrict,command=\"$run\" $key" >>"$authorized"
  install -m 600 -o "$APP_USER" -g "$group" "$authorized" "$APP_KEYS"
  rm -f "$authorized"
  if command -v restorecon >/dev/null; then restorecon -R "$APP_HOME/.ssh"; fi
}

# Writes the pairing code to your .floqix directory, as the app's user, the way the app will
# run its commands, so this fails here, saying why, if that user can't run commands as you.
write_code() {
  as_you="sudo -n -H -u '$run_as' -- /bin/sh -c 'umask 077; cd && mkdir -p .floqix && cat >.floqix/pairing'"
  printf '%s\n' "$code" | su -s /bin/sh -c "$as_you" "$APP_USER" || stop "The $APP_USER user can't run commands as $user. sudo said why above."
}

# Prints the values that the SSH server's configuration, config, gives a setting.
setting() {
  printf '%s\n' "$config" | sed -n "s/^$1 //p"
}

# Whether one of the patterns in $1 matches one of the names in $2.
matches() {
  for pattern in $1; do
    for name in $2; do
      case $name in $pattern) return 0 ;; esac
    done
  done
  return 1
}

# Whether a setting that lists who may log in leaves out the names in $2. It may list some
# for certain addresses alone, after an @, and the app's isn't known here.
leaves_out() {
  listed=$(setting "$1" | sed 's/@.*//')
  [ -n "$listed" ] && ! matches "$listed" "$2"
}

# Whether a setting that lists who may not log in has one of the names in $2.
shuts_out() {
  matches "$(setting "$1" | grep -v @)" "$2"
}

# Exits, naming the setting that keeps the app's user from logging in, and what to do about it.
refuse() {
  stop "The SSH server on this host doesn't let the user $APP_USER log in, because of $1 in its configuration. $2, restart the SSH server, then run the command again."
}

# Exits when the SSH server's configuration keeps the app's user from logging in, as the app
# itself can tell only that the host refused its key.
check_ssh_access() {
  # Debian's and Ubuntu's sshd needs this directory even to print its configuration, and
  # it may not be there until someone first connects, which is when they start sshd.
  mkdir -p /run/sshd
  config=$("$(command -v sshd || echo /usr/sbin/sshd)" -T -C "user=$APP_USER,host=localhost,addr=127.0.0.1" 2>/dev/null || true)
  [ -n "$config" ] || return 0

  if [ "$(setting pubkeyauthentication)" = no ]; then refuse PubkeyAuthentication 'Set it to yes'; fi
  methods=$(setting authenticationmethods)
  if [ -n "$methods" ] && ! matches "$methods" 'any publickey'; then
    refuse AuthenticationMethods "Set it to publickey for $APP_USER, in a Match User block"
  fi
  files=$(setting authorizedkeysfile | sed "s|%h|$APP_HOME|g; s|%u|$APP_USER|g")
  matches "$files" ".ssh/authorized_keys $APP_KEYS" || refuse AuthorizedKeysFile 'Add .ssh/authorized_keys to it'

  groups=$(id -Gn "$APP_USER")
  if shuts_out denyusers "$APP_USER"; then refuse DenyUsers "Change it so that it doesn't match $APP_USER"; fi
  if leaves_out allowusers "$APP_USER"; then refuse AllowUsers "Add $APP_USER to it"; fi
  if shuts_out denygroups "$groups"; then refuse DenyGroups "Change it so that it doesn't match $groups"; fi
  if leaves_out allowgroups "$groups"; then refuse AllowGroups "Add $groups to it"; fi
}

# Everything runs from here, called on the last line, so a truncated download runs nothing.
main() {
  key=${1:-}
  if [ -t 0 ]; then stop 'Run the whole command, from its echo.'; fi
  code=
  read -r code || true
  check_command
  check_host
  user=${SUDO_USER:-root}
  name_you_to_sudo
  create_app_user
  allow_running_as_you
  authorize_key
  # Keeps your systemd services running after you log out, and starts them at boot.
  loginctl enable-linger "$user"
  write_code
  check_ssh_access
  echo "Done. Floqix can connect to this host now, and will run Claude here as $user. Go back to Floqix and press Connect."
}

main "$@"
