## Running locally

### Setting up dns
Add test user subdomain to hosts at **C:\Windows\System32\drivers\etc\hosts**

`127.0.0.1 codeinteractive.localhost`

### Installing nginx

```bash
sudo apt install nginx
sudo systemctl start nginx
sudo systemctl enable nginx
sudo cp nginx.conf /etc/nginx/nginx.conf
sudo nginx -t && sudo systemctl reload nginx
```

### Running with Docker

```bash
docker build -t orchestrator .
docker run --network codeinteractive -p 80:80 -v /var/run/docker.sock:/var/run/docker.sock -v /usr/bin/docker:/usr/bin/docker -it orchestrator
```

