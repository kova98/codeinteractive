# Redeploying orchestrator requires removing all existing driver containers

# pull the latest orchestrator image
docker pull kova98k/codeinteractive:orchestrator

# Remove all existing driver containers
containers=$(docker ps -a --filter "ancestor=kova98k/codeinteractive:driver" --format "{{.ID}}")
if [ -n "$containers" ]; then
    docker rm -f $containers
else
    echo "No containers found for the image 'kova98k/codeinteractive:driver'."
fi

# Run the orchestrator
docker compose up -d