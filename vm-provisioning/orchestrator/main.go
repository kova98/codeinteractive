package main

import (
	"github.com/kova98/codeinteractive/orchestrator/domain"
	"github.com/kova98/codeinteractive/orchestrator/handlers"
	"github.com/kova98/codeinteractive/orchestrator/util"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
)

var activeContainers = make(map[string]*domain.Container)

func main() {

	// The orchestrator service is responsible for:
	// - starting and stopping docker containers and assigning free ports
	// - keeping track of all active containers and their ports
	// - routing user requests to the appropriate container

	sigCh := make(chan os.Signal, 1)
	signal.Notify(sigCh, syscall.SIGINT, syscall.SIGTERM)
	go func() {
		<-sigCh
		log.Println("Shutting down, cleaning up containers...")
		cleanup()
		os.Exit(0)
	}()

	sh := handlers.NewStartHandler(&activeContainers)
	ch := handlers.NewContainerHandler(&activeContainers)

	http.HandleFunc("/start", sh.Handle)
	http.HandleFunc("/container", ch.Handle)

	log.Println("Server is listening on port 8080...")
	log.Fatal(http.ListenAndServe(":8080", nil))
}

func cleanup() {
	for _, container := range activeContainers {
		out, err := util.ExecuteCmd([]string{"docker", "stop", container.Id})
		if err != nil {
			log.Printf("Failed to stop container: %s\n%s", container.Id, out)
			continue
		}
		log.Printf("Stopped container: %s", container.Id)

		out, err = util.ExecuteCmd([]string{"docker", "rm", container.Id})
		if err != nil {
			log.Printf("Failed to remove container: %s\n%s", container.Id, out)
			continue
		}
		log.Printf("Removed container: %s", container.Id)
	}
}
