# Stage 1: Build the Go app
FROM golang:1.23-alpine AS build
WORKDIR /app
COPY . .   
RUN go mod download
RUN go build -o codeint

FROM mcr.microsoft.com/dotnet/sdk:8.0-noble-amd64

WORKDIR /app

COPY --from=build /app/codeint .

USER root

RUN chmod -R 777 /tmp

# Copy Visual Studio Code settings 
COPY vscode-config.json /root/.local/share/code-server/user-data-dir/settings.json

# Copy the code-server configuration file
COPY code-server-config.yaml /root/.config/code-server/config.yaml

# Install code-server
COPY code-server-install.sh .  
RUN chmod +x code-server-install.sh  
RUN sh -x ./code-server-install.sh

EXPOSE 8080
EXPOSE 8081

CMD /bin/sh -c "~/.local/bin/code-server --bind-addr 0.0.0.0:8080 & CODE_SERVER_PID=$! && ./codeint && wait $CODE_SERVER_PID"

