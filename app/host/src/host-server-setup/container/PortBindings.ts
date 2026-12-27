// The ports of the host that Docker binds each port of a container to, by the container's port
// and protocol, such as 2222/tcp, as Docker says them in JSON, with none for a port it binds to
// none. Docker says null for none, which is read with ?. and ??, as a missing value is.
export interface PortBindings {
  [port: string]: { HostPort?: string }[];
}
