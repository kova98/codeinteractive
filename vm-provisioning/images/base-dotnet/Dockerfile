FROM codeinteractive/img-base:latest

USER root

RUN wget https://packages.microsoft.com/config/ubuntu/22.04/packages-microsoft-prod.deb -O packages-microsoft-prod.deb && \
    dpkg -i packages-microsoft-prod.deb && \
    rm packages-microsoft-prod.deb

RUN apt-get update && apt-get install -y \
    apt-transport-https \
    dotnet-sdk-8.0 \
    && rm -rf /var/lib/apt/lists/*

USER anyfiddle