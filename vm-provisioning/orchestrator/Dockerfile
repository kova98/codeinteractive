# Stage 1: Build the Go application
FROM golang:1.23-alpine AS builder
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -o myapp .

# Stage 2: Nginx and Docker CLI
FROM nginx:alpine

# tini ensures that the go process receives signals
RUN apk add --no-cache docker-cli tini

RUN apk add --no-cache docker-cli
COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=builder /app/myapp /usr/local/bin/myapp

EXPOSE 80
EXPOSE 443

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["sh", "-c", "nginx -g 'daemon off;' & /usr/local/bin/myapp"]

