# The toolbox (see CLAUDE.md, beside this file): Linux, with Node and Docker's command
# line, for testing, building and checking the rest of the repository the same way from
# any computer that has Docker. compose.yaml mounts the repository into it, with this
# computer's Docker, which builds and runs the containers it asks for.
#
# Node comes with Docker's official Node image, for the same Debian release as the host's
# container, and Docker's command line with Docker's own: the docker command, buildx,
# which builds images for it, and the certificate authorities they trust, which Node's
# slim image leaves out. Without those, a build that has to pull an image, as every build
# on GitHub does, fails, as buildx fetches the registry's token itself and can't trust
# the connection. So nothing here comes through apt.
FROM node:26-trixie-slim
COPY --from=docker:29-cli /usr/local/bin/docker /usr/local/bin/docker
COPY --from=docker:29-cli /usr/local/libexec/docker/cli-plugins/docker-buildx /usr/local/libexec/docker/cli-plugins/docker-buildx
COPY --from=docker:29-cli /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/ca-certificates.crt
