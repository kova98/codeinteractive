package main

import (
	"encoding/json"
	"github.com/kova98/codeinteractive/docker-monitor/models"
	"log"
	"net/http"
	"os"
	"os/exec"
)

func main() {
	http.HandleFunc("/run-code", func(w http.ResponseWriter, r *http.Request) {
		var req models.RunCodeRequest
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			http.Error(w, "Invalid request body", http.StatusBadRequest)
			return
		}

		// get folder path from request
		folderPath := "/tmp/" + req.User + "/" + req.CourseID

		for _, change := range req.Changes {
			// write content to file
			filePath := folderPath + "/" + change.FileName
			file, err := os.Create(filePath)
			if err != nil {
				http.Error(w, "Failed to create file: "+err.Error(), http.StatusInternalServerError)
				return
			}
			defer file.Close()

			_, err = file.WriteString(change.Content)
			if err != nil {
				http.Error(w, "Failed to write to file", http.StatusInternalServerError)
				return
			}
		}

		executeCmds([][]string{
			{"cd", folderPath},
			{"dotnet", "test"},
		})

		w.WriteHeader(http.StatusOK)
	})

	log.Println("Server is listening on port 8080...")

	log.Fatal(http.ListenAndServe(":8080", nil))
}

func executeCmds(cmds [][]string) error {
	for _, cmd := range cmds {
		execCmd := exec.Command(cmd[0], cmd[1:]...)
		execCmd.Stdout = os.Stdout
		execCmd.Stderr = os.Stderr
		if err := execCmd.Run(); err != nil {
			log.Fatalf("Failed to execute command: %v\n", cmd)
		}
	}

	return nil
}
