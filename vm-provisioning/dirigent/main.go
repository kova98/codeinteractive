package main

import (
	"fmt"
	"github.com/kova98/codeinteractive/monitor/handlers"
	log "github.com/sirupsen/logrus"
	"net/http"
	"os"
	"os/signal"
	"syscall"
)

func main() {

	runCode := handlers.RunCodeHandler{SshKeyPath: "./id_rsa"}
	runVM := handlers.RunVMHandler{}

	machine := runVM.Handle()
	defer machine.StopVMM()

	stop := make(chan os.Signal, 1)
	signal.Notify(stop, os.Interrupt, syscall.SIGTERM)

	http.HandleFunc("/run-code", runCode.Handle)
	http.HandleFunc("/stop", func(w http.ResponseWriter, r *http.Request) {
		err := machine.StopVMM()
		if err != nil {
			log.Fatalf("Failed to stop VM: %v", err)
		}
		w.WriteHeader(http.StatusOK)
		w.Write([]byte("VM stopped\n"))
		stop <- os.Interrupt
	})

	fmt.Println("Server is listening on port 8080...")
	if err := http.ListenAndServe(":8080", nil); err != nil {
		log.Fatalf("Failed to start HTTP server: %v", err)
	}

	<-stop
	fmt.Println("Shutting down server...")
}
