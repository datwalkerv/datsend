# The signaling server. Blood is pinned: every release may change the language.
FROM ubuntu:24.04 AS build
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates clang curl lld git
RUN set -eu; case "$(uname -m)" in \
      x86_64) host=linux-x86_64 sum=0c5e90877eda2a174500dbe02f37b35b0c5e771a7e60919b3eb42cb517fd7e84 ;; \
      aarch64) host=linux-arm64 sum=68a0dd09f4386ee8a39c4120857e015fc94afa1830ca98341bb7a0fb294b2249 ;; \
    esac; \
    curl -fsSL "https://github.com/anomalyco/blood/releases/download/v0.0.25/blood-0.0.25-$host.tar.gz" -o /tmp/blood.tgz; \
    echo "$sum  /tmp/blood.tgz" | sha256sum -c -; \
    mkdir /opt/blood; tar -xzf /tmp/blood.tgz -C /opt/blood
WORKDIR /src
COPY . .
RUN /opt/blood/blood pkg fetch && /opt/blood/blood build signal.main -o /signal

FROM ubuntu:24.04
COPY --from=build /signal /usr/local/bin/signal
USER nobody
EXPOSE 8080
CMD ["signal"]
