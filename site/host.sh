#!/bin/sh
# Sets this Linux host up for the Floqix app, which then runs Claude Code here as you. Add a
# host, in the app, gives you the command that runs this, with a one-time pairing code and
# the app's public key in it, and at the end the port, when it isn't 2222:
#
#   echo <code> | sudo sh -c "$(curl -fsSL https://floqix.com/host.sh)" floqix '<public key>' [port]
#
# It installs Floqix's own server in ~/.floqix, as you, the user who ran sudo, and nothing as
# root. The server runs as you, from boot, and with it an SSH server of its own, on the port
# given, where the app logs in with its key, which may connect to Floqix's server and do
# nothing else. The host's own SSH server, if it runs one, stays as it is. As root, this only
# adds floqix, a second name for you with no password, which the app logs in as, so it needs
# neither your username nor your password, and has your services run while you're logged out.
#
# To undo it, run these as yourself:
#
#   systemctl --user disable --now floqix
#   rm -rf ~/.floqix ~/.config/systemd/user/floqix.service
#   sudo userdel --force floqix
#
# The notes on it are in site/CLAUDE.md, at https://github.com/floqix/floqix.
#
# LC_ALL has the shell, and what this runs, read and print the same in every language.
set -euf
LC_ALL=C
export LC_ALL

SERVER_URL=https://floqix.com/host-server.tar.gz
APP_USER=floqix
APP_USER_COMMENT='The Floqix app'

# What an earlier version of this script created: a user of its own for the app, with a
# directory of its own, and a sudo rule that let it run commands as you.
OLD_APP_HOME=/home/$APP_USER
OLD_SUDOERS=/etc/sudoers.d/$APP_USER

# Prints why it can't go on, to stderr, and exits.
stop() {
  echo "Floqix: $1" >&2
  exit 1
}

# Exits unless key, code and port are what the app's command gives, before anything uses them.
check_command() {
  [ "$(id -u)" = 0 ] || stop 'Run the whole command, with its sudo.'
  case $key in
    *[!A-Za-z0-9+/=\ -]*) stop "The public key in the command isn't valid. Copy the command from Floqix again." ;;
    'ssh-ed25519 AAAA'*' floqix-app') ;;
    *) stop "The public key in the command isn't valid. Copy the command from Floqix again." ;;
  esac
  case $code in
    *[!0-9a-f]*) stop "The pairing code in the command isn't valid. Copy the command from Floqix again." ;;
  esac
  [ "${#code}" = 32 ] || stop "The pairing code in the command isn't valid. Copy the command from Floqix again."
  case $port in
    '' | *[!0-9]*) stop "The port in the command isn't valid. Copy the command from Floqix again." ;;
  esac
}

# Exits unless this host can run Floqix's server: Linux, with systemd, which keeps it running,
# and OpenSSH's server and ssh-keygen, which it runs an SSH server of its own with. It prints
# how to install that rather than do it, as the package can start the host's own SSH server
# too, which opens this host to the network, and that's for you to decide.
check_host() {
  [ "$(uname -s)" = Linux ] || stop 'An SSH host has to run Linux. In Floqix, add a container on this one instead.'
  [ -d /run/systemd/system ] || stop "This host doesn't run systemd, which Floqix needs. In Floqix, add a container on it instead."
  if ! { [ -x /usr/sbin/sshd ] || [ -x /usr/bin/sshd ]; } || ! command -v ssh-keygen >/dev/null; then
    stop "This host doesn't have OpenSSH's server, which Floqix runs its own SSH server with. Install it, such as with \"sudo apt install openssh-server\" or \"sudo dnf install openssh-server\", then run the command again."
  fi
  missing=
  for tool in bash curl tar gzip sha256sum runuser useradd loginctl; do
    command -v "$tool" >/dev/null || missing="$missing $tool"
  done
  [ -z "$missing" ] || stop "This host is missing:$missing. Install that, then run the command again."
}

# Exits unless user, whom Claude is to run as, is one of this host's own users: for one from
# elsewhere, such as a company's directory, the second name would show in place of their own.
check_user() {
  grep -q "^$user:" /etc/passwd ||
    stop "$user isn't in this host's /etc/passwd, as its account comes from elsewhere. Run the command as a user of this host's own."
}

# Prints a field of the app's user, by its number, in /etc/passwd's order.
app_user_field() {
  getent passwd "$APP_USER" | cut -d: -f"$1"
}

# Adds the app's user, as a second name for you: with your user ID, your group and your home
# directory. Its password hash is one that no password matches. /bin/sh, as its shell, runs
# the one command the app may, with none of what your own shell's startup files might print.
add_app_user() {
  if id "$APP_USER" >/dev/null 2>&1; then
    if [ "$(app_user_field 3)" = "$(id -u "$user")" ]; then return; fi
    [ "$(app_user_field 5)" = "$APP_USER_COMMENT" ] || stop "This host already has a user named $APP_USER that Floqix didn't create."
    [ "$(app_user_field 6)" = "$OLD_APP_HOME" ] ||
      stop "Floqix already runs Claude on this host as $(id -un "$(app_user_field 3)"). To have it run as $user instead, run \"sudo userdel --force $APP_USER\", then run the command again."
    remove_old_app_user
  fi
  useradd --non-unique --uid "$(id -u "$user")" --gid "$(id -g "$user")" --no-create-home --home-dir "$(getent passwd "$user" | cut -d: -f6)" \
    --shell /bin/sh --password '*' --comment "$APP_USER_COMMENT" "$APP_USER" 2>/dev/null || stop "Couldn't add the user $APP_USER."
}

# Removes the user of its own that an earlier version of this script created for the app, and
# ends the connections that apps made as it.
remove_old_app_user() {
  echo 'Removing how an earlier version of Floqix logged in…'
  loginctl terminate-user "$APP_USER" 2>/dev/null || true
  userdel --force --remove "$APP_USER" 2>/dev/null || stop "Couldn't remove the user $APP_USER from an earlier version of Floqix."
  rm -f "$OLD_SUDOERS"
}

# Keeps your systemd services running after you log out, and starts them at boot, and has
# your systemd running now, for the server to be one of them.
keep_services_running() {
  loginctl enable-linger "$user"
  systemctl start "user@$(id -u "$user").service"
}

# Downloads Floqix's server to ~/.floqix/server.new, as you, and runs its installer, which
# installs it and has it authorize the app's key (see packaging/ssh-host/install.sh in
# app/host/).
install_server() {
  # What this runs, as you: it expands there, with your home directory.
  # shellcheck disable=SC2016
  script='
    set -eu
    umask 077
    stop() {
      echo "Floqix: $1" >&2
      exit 1
    }
    mkdir -p ~/.floqix
    cd ~/.floqix
    rm -rf server.new
    mkdir server.new
    full="The disk of this host is full. Make some room on it, then run the command again."
    curl -fsSL -o server.new/files.tar.gz "$2" </dev/null || {
      # What curl exits with when it cannot write what it downloads.
      [ $? != 23 ] || stop "$full"
      stop "Its server could not be downloaded from floqix.com. Check the internet connection of this host, then run the command again."
    }
    # tar extracts what it can of a corrupted file, and can take garbage in it for the permissions
    # of server.new itself, which no later run could then delete.
    gzip -t server.new/files.tar.gz ||
      stop "Its server, as downloaded from floqix.com, is corrupted. Check the internet connection of this host, then run the command again."
    # An intact one is about 1 MB once extracted, ten times what was downloaded.
    tar -xzf server.new/files.tar.gz -C server.new || stop "$full"
    rm server.new/files.tar.gz
    exec sh server.new/packaging/ssh-host/install.sh "$1"
  '
  uid=$(id -u "$user")
  home=$(getent passwd "$user" | cut -d: -f6)
  printf '%s\n' "$code" | (
    cd /
    runuser -u "$user" -- env HOME="$home" USER="$user" LOGNAME="$user" XDG_RUNTIME_DIR="/run/user/$uid" \
      FLOQIX_PORT="$port" sh -c "$script" floqix "$key" "$SERVER_URL"
  )
}

# Everything runs from here, called on the last line, so a truncated download runs nothing.
main() {
  key=${1:-}
  port=${2:-2222}
  if [ -t 0 ]; then stop 'Run the whole command, from its echo.'; fi
  code=
  read -r code || true
  check_command
  check_host
  user=${SUDO_USER:-root}
  check_user
  add_app_user
  keep_services_running
  install_server || exit 1
  echo
  echo "Claude will run here as $user."
}

main "$@"
