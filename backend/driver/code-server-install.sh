#!/bin/sh

VERSION=4.93.1
mkdir -p ~/.local/lib ~/.local/bin
curl -fL https://github.com/coder/code-server/releases/download/v$VERSION/code-server-$VERSION-linux-amd64.tar.gz \
  | tar -C ~/.local/lib -xz
mv ~/.local/lib/code-server-$VERSION-linux-amd64 ~/.local/lib/code-server-$VERSION
ln -s ~/.local/lib/code-server-$VERSION/bin/code-server /usr/bin/code-server

## Install c# extension
## No longer necessary. We do it manually on the host 

#code-server --install-extension  muhammad-sammy.csharp@2.55.28
#code-server --install-extension  fabiospampinato.vscode-terminals@1.15.0
