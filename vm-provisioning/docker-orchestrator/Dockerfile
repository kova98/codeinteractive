# Stage 1: Build the Go app
FROM golang:1.23-alpine AS build
WORKDIR /app
COPY . .   
RUN go mod download
RUN go build -o codeint

# Stage 2: Runtime environment with .NET SDK
FROM mcr.microsoft.com/dotnet/sdk:7.0-alpine
WORKDIR /app
COPY --from=build /app/codeint .
EXPOSE 8080
CMD ["./codeint"]
