package main

import (
	"context"
	"fmt"
	"github.com/kova98/codeinteractive/monitor/handlers"
	log "github.com/sirupsen/logrus"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"
)

func main() {
	codeRunner := handlers.NewCodeRunner("./id_rsa")
	machineRunner := handlers.MachineRunner{}

	machine := machineRunner.RunVM()
	defer machine.StopVMM()

	stop := make(chan os.Signal, 1)
	signal.Notify(stop, os.Interrupt, syscall.SIGTERM)

	server := &http.Server{Addr: ":8080"}

	http.HandleFunc("/run-code", codeRunner.HandleRunCode)
	http.HandleFunc("/stop", func(w http.ResponseWriter, r *http.Request) {
		err := machine.StopVMM()
		if err != nil {
			log.Fatalf("Failed to stop VM: %v", err)
		}
		w.WriteHeader(http.StatusOK)
		w.Write([]byte("VM stopped\n"))
		stop <- os.Interrupt
	})

	go func() {
		fmt.Println("Server is listening on port 8080...")
		if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("Failed to start HTTP server: %v", err)
		}
	}()

	<-stop
	fmt.Println("Shutting down server...")
	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()
	if err := server.Shutdown(ctx); err != nil {
		log.Fatalf("Server forced to shutdown: %v", err)
	}

	fmt.Println("Server stopped")
}
