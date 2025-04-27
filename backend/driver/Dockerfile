# Stage 1: Build the Go app
FROM golang:1.23-alpine AS build
WORKDIR /app
COPY . .   
#RUN go mod download     -- No dependencies yet
RUN go build -o codeint

# Stage 2: Set up environment and code-server
FROM mcr.microsoft.com/dotnet/sdk:9.0-noble-amd64

WORKDIR /app

USER root
RUN chmod -R 777 /tmp

# Install .NET 8 SDK, and EF Core tools
RUN wget https://dotnet.microsoft.com/download/dotnet/scripts/v1/dotnet-install.sh -O /tmp/dotnet-install.sh && \
    chmod +x /tmp/dotnet-install.sh && \
    /tmp/dotnet-install.sh --channel 8.0 --install-dir /usr/share/dotnet && \
    dotnet tool install --global dotnet-ef --version 9.*

ENV PATH="${PATH}:/root/.dotnet/tools"

# Install code-server
COPY code-server-install.sh /tmp/
RUN chmod +x /tmp/code-server-install.sh && sh -x /tmp/code-server-install.sh

# Copy vscode and code-server config
COPY vscode-config.json /root/.local/share/code-server/User/settings.json
COPY code-server-config.yaml /root/.config/code-server/config.yaml

COPY --from=build /app/codeint .

# Set terminal prompt
RUN echo "export PS1='\\$ '" >> /root/.bashrc

EXPOSE 8080
EXPOSE 8081

# Start code-server and application. code-server output is suppressed.
CMD /bin/sh -c "code-server --bind-addr 0.0.0.0:8080 > /dev/null 2>&1 & CODE_SERVER_PID=$! && ./codeint && wait $CODE_SERVER_PID"

