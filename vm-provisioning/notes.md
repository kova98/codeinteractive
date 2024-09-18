### start a vm in less than a second

https://jvns.ca/blog/2021/01/23/firecracker--start-a-vm-in-less-than-a-second/

### getting started

https://github.com/firecracker-microvm/firecracker/blob/main/docs/getting-started.md


### vscode in browser

https://github.com/coder/code-server

### next steps

- i still need to figure out how to build an image for firecracker and copy it with custom files for each user
- the images are now built, but the size is too large. i need to figure out how to make them smaller
- resize2fs -P image.ext4 gives me 520981 which is 2.2 GB per image, too large. try with alpine
- lets ignore the size for now and focus on the functionality
- the goal is to run a vm that can be ssh-d into

### 2024-09-17
- ditched the docker image and moved everything to create-rootfs.sh
- still cant figure out why i cant ssh into the vm