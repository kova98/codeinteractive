# Code Interactive backend

The Code Interactive backend consists of two components:
- orchestrator
- user containers (driver)

More in /deploy/README.md

## Running Locally

### Installing dependencies
Make sure `docker.io` and `docker-compose-v2` are installed. 

```bash
apt install docker-io
apt install docker-compose-v2
```

### Building and running

You can either pull the images or build them from source. Both driver and orchestrator need to be available, but only the orchestrator needs to be running. 
```bash
make build
make run
```

### Setting up dns

We rely on dns 

Only the users that are added to hosts can be used to run containers.

Add the test user subdomain to your hosts file.

`127.0.0.1 codeinteractive.localhost`