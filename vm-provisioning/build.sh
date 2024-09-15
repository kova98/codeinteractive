#!/usr/bin/env bash

#docker build -f images/rootfs-builder/Dockerfile -t codeinteractive/rootfs-builder:latest ./images/rootfs-builder
docker build -f images/base/Dockerfile -t codeinteractive/img-base:latest ./images/base
#docker build -f images/base-dotnet/Dockerfile -t codeinteractive/img-base-dotnet:latest .


#docker run \
#    --privileged \
#    -v /var/run/docker.sock:/var/run/docker.sock \
#    -v $(pwd)/output:/output \
#    anyfiddle/firecracker-rootfs-builder codeinteractive/img-base-dotnet:latest
   
docker container rm img-base -f
docker run -d -p 2222:22 --name img-base codeinteractive/img-base:latest

