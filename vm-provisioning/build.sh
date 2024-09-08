docker build -f images/rootfs-builder/Dockerfile -t codeinteractive/rootfs-builder:latest ./images/rootfs-builder
docker build -f images/base/Dockerfile -t codeinteractive/img-base:latest .
docker build -f images/base-dotnet/Dockerfile -t codeinteractive/img-base-dotnet:latest .


docker run \
    --privileged \
    -v /var/run/docker.sock:/var/run/docker.sock \
    -v $(pwd)/output:/output \
    codeinteractive/rootfs-builder codeinteractive/img-dotnet:latest