# Dockerfile for building the VM images

# Use the official .NET runtime as a parent image
FROM mcr.microsoft.com/dotnet/runtime:8.0 AS base

WORKDIR /app

# TODO: build and copy the monitor
COPY . .