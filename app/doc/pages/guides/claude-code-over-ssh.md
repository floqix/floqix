# Run Claude Code on a remote server over SSH

Floqix can run Claude Code on a Linux server and show its sessions beside your local ones. Claude keeps going there while your laptop sleeps.

## What you need

- [x] **Linux server.** With systemd, on x86-64 or ARM64. Floqix is tested on Ubuntu and Fedora, though not with SELinux on.
- [x] **OpenSSH's server.** Installed there, but not necessarily running. If it's missing, the command says how to install it.
- [x] **User who can run sudo.** Claude works as this user, with its files and tools. It has to be one of the server's own users, not one from a directory service such as LDAP.
- [x] **Open port.** The server has to allow inbound connections from your laptop on TCP port 2222, or on another one from 1024 up.
- [x] **Claude account.** To sign in with on the server. You can [use an API key](../containers-and-ssh-hosts.md#claudes-sign-in-on-a-host) instead.

## Connect the server

1. ### Add a host

   Click **+** beside **Projects** in the sidebar, then click **Add a container or host**.

   ![The New project dialog, with Local machine and Add a container or host.](../../images/new-project-host.webp)

2. ### Choose SSH host

   ![The dialog Add a container or host, with Container and SSH host, and what each means for Claude.](../../images/add-host-ssh.webp)

3. ### Enter the server's address

   Enter its hostname or IP address. Names from your SSH config don't work here, as Floqix never reads it. Change the port if something else on the server uses 2222.

   ![The top of the Add a host dialog. The server's address and port 2222 are filled in, and Floqix has found the server.](../../images/ssh-address.webp)

4. ### Run the command on the server

   In Floqix, click **Copy**.

   ![The command in the Add a host dialog, with the button Copy. Under it, Floqix waits for its host server to answer on port 2222.](../../images/ssh-command.webp)

   Log in to the server as the user that Claude should work as, and run the command there. It looks like this, but with the code and the key filled in:

   ```sh On the server
   echo <pairing code> | sudo sh -c "$(curl -fsSL https://floqix.com/host.sh)" floqix '<Floqix's public key>'
   ```

   The first time, it downloads about 60 MB. Once it has run, Floqix connects by itself. See [what the command changes](#what-the-command-changes).

5. ### Sign Claude in

   Floqix installs Claude Code there, unless the server has it. Then click **Sign in with your browser**. If Claude is signed in there already, you skip this.

   ![The last step in the Add a host dialog, Sign Claude in, with the buttons Sign in with your browser and Use a code instead.](../../images/ssh-sign-in.webp)

6. ### Create a project there

   Click **New project on *your server***. Enter a name and the absolute path of a folder that's on the server already, such as a repository you've cloned.

   ![The New project dialog for the server, with a name and the folder's absolute path filled in.](../../images/ssh-project.webp)

7. ### Start a session

   The project's own page opens. Click **New session** there.

   ![The top of the project's own page, with its name, its folder on the server, and the button New session.](../../images/ssh-new-session.webp)

8. ### Send Claude a message

   Say what you want done. In the sidebar, the project has the server's name beside it.

   ![The sidebar, where the project has the server's name beside it, and its session under it.](../../images/ssh-session.webp)

You can now close Floqix or your laptop, and Claude goes on until it's done or needs you. [What keeps going](../containers-and-ssh-hosts.md#what-keeps-going-without-floqix) says what waits until you're back.

## If it doesn't connect

Look for the message that Floqix shows as you add the server. Once it's connected, the [Hosts page](../containers-and-ssh-hosts.md#the-hosts-page) says what's wrong with it, and **Reconnect** there fixes a lost connection or sign-in.

### Couldn't resolve the hostname

Check the address, or enter the server's IP address.

### Still no answer

If the command is still running, give it time. If it has finished, allow inbound connections on port 2222 in the server's firewall, such as its security group on AWS, and check the address.

### Nothing is listening on port 2222 yet

The command may still be running, as it downloads about 60 MB the first time. If it has finished, check that it ended without an error.

### The server hasn't authorized the app's key on port 2222 yet

The command does that. If it has run, something else on the server may be using port 2222, so enter another port and run the command again.

### The one-time pairing code has expired

The command ran more than 15 minutes ago. Run it again.

### ssh isn't installed

This is about your local machine. Install the OpenSSH client there, then click **Try again**.

## What the command changes

You can read [the script](../../../../site/host.sh) before you run it.

| Where | What it does |
| --- | --- |
| **As root** | It adds a second name for your user, `floqix`, which has no password and is what Floqix logs in as. It also lets your services run while you're logged out. It installs nothing as root. |
| **As you** | It installs Floqix's server and a Node.js for it in `~/.floqix`, and a systemd service that starts the server with the machine. |
| **On the port you chose** | That server runs its own SSH server. Only Floqix's key can log in to it, and only to reach Floqix's server, with no shell, file transfer, or port forwarding. |

The machine's own SSH server stays as it is.

## Remove Floqix from the server

First remove the server in Floqix: open **Hosts**, click the server, then click **Remove host**. That also deletes its projects and sessions in Floqix and ends what Claude is doing there.

Then run this on the server, as the user you ran the command as:

```sh On the server
systemctl --user disable --now floqix
rm -rf ~/.floqix ~/.config/systemd/user/floqix.service
sudo userdel --force floqix
```

Your own user, your files, Claude Code, and its sign-in stay. So does lingering, which runs your services while you're logged out. If nothing else of yours needs it, turn it off with `sudo loginctl disable-linger "$USER"`.
