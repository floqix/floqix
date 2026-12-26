# The app's container's image, as this checkout builds it, for the tests' hosts to run (see
# ContainerImage): the same, but that it trusts the mock internet's certificate authority, as
# those hosts do.
FROM test-container
USER root
COPY authority.crt /usr/local/share/ca-certificates/test-authority.crt
RUN update-ca-certificates
USER claude
