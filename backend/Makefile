build:
	@containers=$$(docker ps -a --filter "ancestor=kova98k/codeinteractive:driver" --format "{{.ID}}"); \
	if [ -n "$$containers" ]; then \
		docker rm -f $$containers; \
	else \
		echo "No containers found for the image 'kova98k/codeinteractive:driver'."; \
	fi; \
	docker build -t kova98k/codeinteractive:driver ./driver
	docker build -t kova98k/codeinteractive:orchestrator ./orchestrator

push: 
	docker push kova98k/codeinteractive:driver
	docker push kova98k/codeinteractive:orchestrator

run:
	@containers=$$(docker ps -a --filter "ancestor=kova98k/codeinteractive:driver" --format "{{.ID}}"); \
	if [ -n "$$containers" ]; then \
		docker rm -f $$containers; \
	else \
		echo "No containers found for the image 'kova98k/codeinteractive:driver'."; \
	fi; \
	docker compose -f orchestrator/local.docker-compose.yml up -d 
				