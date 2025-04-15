# Code Interactive backend

The Code Interactive backend consists of two components:
- orchestrator
- user containers (driver)

More in /deploy/README.md

## Running Locally

Make sure `docker.io` and `docker-compose-v2` are installed. 

```bash
apt install docker-io
apt install docker-compose-v2
```

Build the images and run orchestrator
```bash
make build
make run
```