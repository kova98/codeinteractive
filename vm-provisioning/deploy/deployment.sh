
# Build the driver
cd driver
docker build -t kova98k/codeinteractive:driver .
docker push kova98k/codeinteractive:driver

# Build the orchestrator
cd ../orchestrator
docker build -t kova98k/codeinteractive:orchestrator .
docker push kova98k/codeinteractive:orchestrator

# Run the orchestrator
#docker rm -f orchestrator
#docker run -d -p 80:80 -v /var/run/docker.sock:/var/run/docker.sock --env DOMAIN=be.codeinteractive.dev --name orchestrator --network codeinteractive kova98k/codeinteractive:orchestrator 
