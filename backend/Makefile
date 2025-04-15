build:
	docker build -t kova98k/codeinteractive:driver ./driver
	docker build -t kova98k/codeinteractive:orchestrator ./orchestrator

push: 
	docker push kova98k/codeinteractive:driver
	docker push kova98k/codeinteractive:orchestrator

run:
	docker compose -f orchestrator/local.docker-compose.yml up -d