FROM ubuntu:24.10

ARG DEBIAN_FRONTEND=noninteractive
ENV TZ=Etc/UTC

RUN apt-get update && apt-get install -y \
    curl \
    build-essential \
    dumb-init \
    git \
    htop \
    less \
    locales \
    nano \
    net-tools \
    openssl \
    openssh-server \
    software-properties-common \
    sudo \
    unzip \
    wget \
    && rm -rf /var/lib/apt/lists/*

RUN locale-gen en_US.UTF-8
# We cannot use update-locale because docker will not use the env variables
# configured in /etc/default/locale so we need to set it manually.
ENV LC_ALL=en_US.UTF-8 \
    SHELL=/bin/bash

COPY id_rsa.pub /root/.ssh/authorized_keys

# Set permissions for SSH access
RUN mkdir -p /root/.ssh && \
    chown -R root:root /root/.ssh && \
    chmod 700 /root/.ssh && \
    chmod 600 /root/.ssh/authorized_keys

# Generate SSH host keys
RUN mkdir -p /run/sshd && ssh-keygen -A

RUN echo "LogLevel DEBUG3" >> /etc/ssh/sshd_config
RUN echo "UseDNS no" >> /etc/ssh/sshd_config

RUN curl -SsL https://github.com/boxboat/fixuid/releases/download/v0.4/fixuid-0.4-linux-amd64.tar.gz | tar -C /usr/local/bin -xzf - && \
  chown root:root /usr/local/bin/fixuid && \
  chmod 4755 /usr/local/bin/fixuid && \
  mkdir -p /etc/fixuid && \
  printf "user: root\ngroup: root\n" > /etc/fixuid/config.yml

# Expose SSH port
EXPOSE 22

# Set entrypoint and command to run SSH as root
ENTRYPOINT ["dumb-init", "fixuid", "-q"]
CMD ["/usr/sbin/sshd", "-D"]
