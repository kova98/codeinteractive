# Stage 1: Build the Go application
FROM golang:1.23-alpine AS builder
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -o orchestrator .

# Stage 2: Nginx and Docker CLI
FROM nginx:alpine

RUN apk add --no-cache docker-cli tini

COPY --from=builder /app/orchestrator /usr/local/bin/orchestrator
COPY nginx.conf /etc/nginx/nginx.conf.template
COPY entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

EXPOSE 80
EXPOSE 443

# tini ensures that the Go process receives signals
ENTRYPOINT ["/sbin/tini", "--", "/usr/local/bin/entrypoint.sh"]
