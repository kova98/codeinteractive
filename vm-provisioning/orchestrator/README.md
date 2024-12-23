## Running locally

### Setting up dns
Add test user subdomain to hosts at **C:\Windows\System32\drivers\etc\hosts**

Only the users that are added to hosts can be used to run containers.

`127.0.0.1 codeinteractive.localhost`

### Running with Docker

```bash
docker build -t kova98k/codeinteractive:orchestrator .
docker-compose up -d
```

