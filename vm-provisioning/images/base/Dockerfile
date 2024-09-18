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

# Create 'user' and set password
RUN useradd -m user && \
    echo 'user:pass' | chpasswd

# Copy SSH key
COPY id_rsa.pub /home/user/.ssh/authorized_keys

# Set permissions
RUN mkdir -p /home/user/.ssh && \
    chown -R user:user /home/user/.ssh && \
    chmod 700 /home/user/.ssh && \
    chmod 600 /home/user/.ssh/authorized_keys

# Generate SSH host keys
RUN mkdir -p /run/sshd && ssh-keygen -A

# Increase SSHD log level
RUN echo "LogLevel DEBUG3" >> /etc/ssh/sshd_config

RUN curl -SsL https://github.com/boxboat/fixuid/releases/download/v0.4/fixuid-0.4-linux-amd64.tar.gz | tar -C /usr/local/bin -xzf - && \
  chown root:root /usr/local/bin/fixuid && \
  chmod 4755 /usr/local/bin/fixuid && \
  mkdir -p /etc/fixuid && \
  printf "user: user\ngroup: user\n" > /etc/fixuid/config.yml

# Create .ssh directory and copy public key
RUN mkdir -p /home/user/.ssh
COPY id_rsa.pub /home/user/.ssh/authorized_keys

# Set correct permissions for .ssh directory and authorized_keys
RUN chown -R user:user /home/user/.ssh \
    && chmod 700 /home/user/.ssh \
    && chmod 600 /home/user/.ssh/authorized_keys 
    
EXPOSE 22

ENTRYPOINT ["dumb-init", "fixuid", "-q"]
CMD ["/usr/sbin/sshd", "-D"]