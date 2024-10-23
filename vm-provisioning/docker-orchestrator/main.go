package main

import (
	"encoding/json"
	"fmt"
	"github.com/kova98/codeinteractive/docker-monitor/middleware"
	"github.com/kova98/codeinteractive/docker-monitor/models"
	"log"
	"net/http"
	"os"
	"os/exec"
)

func main() {

	initializeUser("codeinteractive")

	mux := http.NewServeMux()
	mux.Handle("/run-code", middleware.CORS(http.HandlerFunc(runCodeHandler)))

	log.Println("Server is listening on port 8080...")
	log.Fatal(http.ListenAndServe(":8080", mux))
}

func runCodeHandler(w http.ResponseWriter, r *http.Request) {
	var req models.RunCodeRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	// get folder path from request
	folderPath := getCoursePath(req.User, req.CourseID)

	for _, change := range req.Changes {
		// write content to file

		filePath := folderPath + "/" + change.FileName

		file, err := os.OpenFile(filePath, os.O_WRONLY, 0644)
		if err != nil {
			if os.IsNotExist(err) {
				http.Error(w, "File does not exist.", http.StatusBadRequest)
			} else {
				http.Error(w, "Failed to open file: "+err.Error(), http.StatusInternalServerError)
			}
			return
		}
		defer func() {
			if err := file.Close(); err != nil {
				log.Printf("Failed to close file: %v\n", err)
			}
		}()

		// Write content to the file
		_, err = file.Write([]byte(change.Content))
		if err != nil {
			http.Error(w, "Failed to write to file: "+err.Error(), http.StatusInternalServerError)
			return
		}
	}

	// Execute command and capture output
	output, err := executeCmd([]string{"dotnet", "test", "."}, folderPath)
	if err != nil {
		http.Error(w, "Failed to execute command: "+err.Error()+"\n"+output, http.StatusInternalServerError)
		return
	}

	// Return the output of the command in the response
	w.WriteHeader(http.StatusOK)
	w.Write([]byte(output))
}

func getCoursePath(username string, courseID string) string {
	return fmt.Sprint("/tmp/", username, "/", courseID)
}

func initializeUser(username string) {
	// create dir for course testing-in-dotnet
	dirPath := getCoursePath(username, "testing-in-dotnet")
	if _, err := os.Stat(dirPath); os.IsNotExist(err) {
		if err := os.MkdirAll(dirPath, os.ModePerm); err != nil {
			log.Fatalf("Failed to create folder: %v\n", dirPath)
		}
	}

	// copy contents of testing-in-dotnet to the dir
	srcDir := "courses/testing-in-dotnet/."
	cmd := exec.Command("cp", "-r", srcDir, dirPath)
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr

	if err := cmd.Run(); err != nil {
		log.Fatalf("Failed to copy directory: %v", err)
	}
}

func executeCmd(cmd []string, path string) (string, error) {
	execCmd := exec.Command(cmd[0], cmd[1:]...)
	execCmd.Dir = path

	// Capture both stdout and stderr
	output, err := execCmd.CombinedOutput()
	if err != nil {
		log.Printf("Failed to execute command: %v\n %s", cmd, err.Error())
		return string(output), err
	}

	return string(output), nil
}
