package main

import (
	"encoding/json"
	"github.com/kova98/codeinteractive/docker-monitor/models"
	"log"
	"net/http"
)

func main() {
	http.HandleFunc("/run-code", func(w http.ResponseWriter, r *http.Request) {
		var req models.RunCodeRequest
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			http.Error(w, "Invalid request body", http.StatusBadRequest)
			return
		}

		w.WriteHeader(http.StatusOK)
	})

	log.Fatal(http.ListenAndServe(":8080", nil))
}
