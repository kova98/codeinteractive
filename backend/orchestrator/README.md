# Orchestrator

The orchestrator service is responsible for:
- starting and stopping docker containers and assigning free ports
- keeping track of all active containers and their ports


## Running locally

### Setting up dns

Only the users that are added to hosts can be used to run containers. 

Add the test user subdomain to your hosts file.

`127.0.0.1 codeinteractive.localhost`

### Running with Docker

```bash
docker build -t kova98k/codeinteractive:orchestrator .
docker-compose up -d
```

