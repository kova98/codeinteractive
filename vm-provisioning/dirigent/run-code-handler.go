package main

import (
	"encoding/json"
	"fmt"
	"io/ioutil"
	"net/http"
	"path/filepath"
)

type CodeChange struct {
	FileName string `json:"fileName"`
	Content  string `json:"content"`
}

type RunCodeRequest struct {
	User       string       `json:"user"`
	CourseID   string       `json:"courseId"`
	CourseStep int          `json:"courseStep"`
	Changes    []CodeChange `json:"changes"`
}

func runCodeHandler(w http.ResponseWriter, r *http.Request) {
	var req RunCodeRequest

	// Decode the incoming JSON request body
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request payload", http.StatusBadRequest)
		return
	}

	// Validate required fields
	if req.User == "" || req.CourseID == "" || req.CourseStep == 0 || len(req.Changes) == 0 {
		http.Error(w, "Missing required fields", http.StatusBadRequest)
		return
	}

	// Define the base path for the user's environment in DigitalOcean storage
	basePath := fmt.Sprintf("/mnt/digitalocean/%s/%s/step%d", req.User, req.CourseID, req.CourseStep)

	// Apply the changes to the user's environment
	for _, change := range req.Changes {
		filePath := filepath.Join(basePath, change.FileName)

		// Create or overwrite the file with the new content
		if err := ioutil.WriteFile(filePath, []byte(change.Content), 0644); err != nil {
			http.Error(w, fmt.Sprintf("Failed to update file: %s", change.FileName), http.StatusInternalServerError)
			return
		}
	}

	// Here you would trigger the VM to run the code and capture the output
	output, err := runCodeInVM(req.User, req.CourseID, req.CourseStep)
	if err != nil {
		http.Error(w, fmt.Sprintf("Failed to run code: %v", err), http.StatusInternalServerError)
		return
	}

	// Return the output as the response
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	w.Write([]byte(output))
}

// Placeholder function to simulate running the code in a VM
func runCodeInVM(user, courseID string, courseStep int) (string, error) {
	// For demonstration purposes, let's assume this function starts the VM,
	// injects the updated code, runs `dotnet test`, and captures the output.

	// You'd typically have code here that:
	// - Starts the VM
	// - Copies the updated files to the VM
	// - Executes the `dotnet test` command in the VM
	// - Captures and returns the output

	// For now, we return a mock output
	return fmt.Sprintf("Output of dotnet test for user %s, course %s, step %d", user, courseID, courseStep), nil
}
