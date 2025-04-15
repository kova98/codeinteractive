### start a vm in less than a second

https://jvns.ca/blog/2021/01/23/firecracker--start-a-vm-in-less-than-a-second/

### getting started

https://github.com/firecracker-microvm/firecracker/blob/main/docs/getting-started.md


### vscode in browser

https://github.com/coder/code-server

### 2024-09-17
- ditched the docker image and moved everything to create-rootfs.sh
- still cant figure out why i cant ssh into the vm

### 2024-10-06
- finally figured building and running the vm, can ssh and copy files into it
- still need to figure out how to run tests insid it. running dotnet --version makes firecracker crash with no logs.
  i'll have to look into why it's crashing and try to set up proper logging
- maybe i should've gone with a simple docker deployment?

### 2024-10-13
- i added more ram to the machine and it stopped crashing.
- i can now connect via ssh, transfer files and run dotnet test, however, connecting via ssh takes about 30 seconds
- i need to figure out how to speed up the connection time
- running tests fails because the filesystem is readonly, i need to figure out how to make it writable
- i'm giving up on firecracker, i'll use docker containers for now