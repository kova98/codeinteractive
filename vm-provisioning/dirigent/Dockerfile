# Use the official Golang image to build the Go application
FROM golang:1.23 AS builder

# Set the working directory inside the container
WORKDIR /app

# Copy the Go modules manifest and download dependencies
COPY go.mod go.sum ./
RUN go mod download

# Copy the source code to the container
COPY . .

# Compile the Go application
RUN go build -o server .

# Create the final stage of the Docker image
FROM ubuntu:22.04

# Install required dependencies
RUN apt-get update && \
    apt-get install -y \
    sudo \
    qemu-kvm \
    iproute2 \
    && rm -rf /var/lib/apt/lists/*

# Set the working directory
WORKDIR /app

# Copy the kernel from the project root
COPY hello-vmlinux.bin /app/hello-vmlinux.bin

# Copy the Firecracker binary from the project root
COPY firecracker /usr/local/bin/firecracker

# Ensure the Firecracker binary is executable
RUN chmod +x /usr/local/bin/firecracker

# Copy the compiled Go binary from the builder stage
COPY --from=builder /app/server /app/server

# Expose the port on which the server will run
EXPOSE 8080

# Run the Go application
CMD ["./server"]
