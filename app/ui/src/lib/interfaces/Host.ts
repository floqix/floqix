import type { FolderHost } from './FolderHost.ts';
import type { NewHost } from './NewHost.ts';

// A host, a machine that a project's sessions can run on (see Sessions): its name, and its
// address, a hostname or an IP address, such as 192.168.1.20. It is one of two kinds: the
// app's container on a host, or an SSH host, a Linux host where Claude runs directly, as one
// of its users. New project's Add a container and Add a host (AddHostStep) name each by its
// address, and keep how the app reaches it (reach): localhost, for the app's container on the
// local machine, or a line with the user to log in as, the host's address and port, and its
// host key (see HostLine), which the app wrote as it paired with the host, or an older
// version's command printed. A container added before the app kept it has none. An SSH host
// has linux too: the user Claude runs as, and the port of the app's SSH server there, or for
// one added before the app had one there, of the host's own. One added before the app could
// set one up has linux alone, until it's added again.
export interface Host extends NewHost, FolderHost {}
