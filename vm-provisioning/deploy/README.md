# Deployment

CodeInteractive is deployed on a single virtual machine running Ubuntu and Nginx.

It consists of the following parts:

- root nginx
- orchestrator
- user containers

This "root" nginx is configured using ./default.conf. It points to the "inner" (orchestrator) nginx on port 5000.

## Orchestrator

The Orchestrator is used to start, stop and keep track of the User Containers.

It is created using the `kova98k/codeinteractive:orchestrator` image.

On **runtime** (see ../orchestrator/entrypoint.sh), it substitutes the DOMAIN env variable inside the nginx config. 

This is very important for routing requests because we use it to extract subdomains from the request urls, so that we can route users to their containers.

Locally, this would be `localhost`, and in production, something like `be.codeinteractive.dev`. 

Its docker socket (/var/run/docker.sock) is mounted to the host's docker socket, so that it can start and stop containers on the host VM. 

See ../orchestrator/docker-compose.yml to see how these are set up and what else is required. 

The orchestrator has a hardcoded memory and swap value for containers. The swap needs to be configured on the host machine. 

## User containers

User Containers are created using the `kova98k/codeinteractive:driver` image. 

They consist of:

- a code-server instance running on port 8080
- a driver app running on port 8081
