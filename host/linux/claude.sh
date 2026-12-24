# Finds the user's own Claude Code on the host, or installs it with Anthropic's installer
# when there's none.
if version=$(claude --version 2>/dev/null); then
  show 'claude --version'
  echo "$version"
  tell version "${version%% *}"
  tell found
  exit
fi

tell installing
show 'curl -fsSL https://claude.ai/install.sh | bash'
installer=$(~/.floqix/bin/floqix run curl -fsSL https://claude.ai/install.sh)
~/.floqix/bin/floqix run bash -c "$installer"
version=$(claude --version)
tell version "${version%% *}"
