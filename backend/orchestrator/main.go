package main

import (
	"github.com/kova98/codeinteractive/orchestrator/domain"
	"github.com/kova98/codeinteractive/orchestrator/handlers"
	"github.com/kova98/codeinteractive/orchestrator/util"
	"log"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
)

var activeContainers = make(map[string]*domain.Container)

func main() {
	logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))

	sigCh := make(chan os.Signal, 1)
	signal.Notify(sigCh, syscall.SIGINT, syscall.SIGTERM, syscall.SIGQUIT)
	go func() {
		<-sigCh
		logger.Info("Shutting down, cleaning up containers...")
		// TODO: don't clean up. Instead, save container info to a file and reload it on startup
		cleanup(logger)
		os.Exit(0)
	}()

	sh := handlers.NewStartHandler(&activeContainers, logger)

	http.HandleFunc("/start", sh.Handle)

	logger.Info("Server is listening on port 8080")
	log.Fatal(http.ListenAndServe(":8080", nil))
}

func cleanup(l *slog.Logger) {
	for _, container := range activeContainers {
		out, err := util.ExecuteCmd("docker", "stop", "--time", "1", container.Id)
		if err != nil {
			l.Error("failed to stop container", "containerId", container.Id, "output", out)
			continue
		}

		out, err = util.ExecuteCmd("docker", "rm", "-f", container.Id)
		if err != nil {
			l.Error("failed to remove container", "containerId", container.Id, "output", out)
			continue
		}
	}
}
