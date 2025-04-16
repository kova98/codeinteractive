package main

import (
	"github.com/kova98/codeinteractive/driver/handlers"
	"log"
	"log/slog"
	"net/http"
	"os"
)

func main() {
	logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	submitTestHandler := handlers.NewSubmitTestHandler(logger)
	submitRunHandler := handlers.NewSubmitRunHandler(logger)
	changeStepHandler := handlers.NewChangeStepHandler(logger)
	initUserHandler := handlers.NewInitUserHandler(logger)

	mux := http.NewServeMux()
	mux.Handle("/submit/test", http.HandlerFunc(submitTestHandler.Handle))
	mux.Handle("/submit/run", http.HandlerFunc(submitRunHandler.Handle))

	// TODO: Remove CORS. This should be called from the backend, not exposed to the browser
	mux.Handle("/run-cmd", CORS(http.HandlerFunc(handlers.RunCmdHandler)))
	mux.Handle("/change-step", CORS(http.HandlerFunc(changeStepHandler.Handle)))
	mux.Handle("/init-course", CORS(http.HandlerFunc(initUserHandler.Handle)))

	logger.Info("Server is listening on port 8081")
	log.Fatal(http.ListenAndServe(":8081", mux))
}
