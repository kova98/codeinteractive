package main

import (
	"encoding/json"
	"fmt"
	"github.com/kova98/codeinteractive/docker-monitor/middleware"
	"github.com/kova98/codeinteractive/docker-monitor/models"
	"log"
	"net/http"
	"net/url"
	"os"
	"os/exec"
)

func main() {

	initializeUser("codeinteractive")

	mux := http.NewServeMux()
	mux.Handle("/run-code", middleware.CORS(http.HandlerFunc(runCodeHandler)))
	mux.Handle("/change-step", middleware.CORS(http.HandlerFunc(changeStepHandler)))

	log.Println("Server is listening on port 8081...")
	log.Fatal(http.ListenAndServe(":8081", mux))
}

func changeStepHandler(w http.ResponseWriter, r *http.Request) {
	var req models.ChangeStepRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	dirPath := getCoursePath(req.User, req.CourseID)

	output, err := executeCmds([][]string{
		{"git", "checkout", "-f", req.CourseStep},
		{"git", "reset", "--hard", "origin/" + req.CourseStep},
	}, dirPath)
	if err != nil {
		http.Error(w, "Failed to execute command: "+err.Error()+"\n"+output, http.StatusInternalServerError)
		return
	}

	// Return the output of the command in the response
	w.WriteHeader(http.StatusOK)
	w.Write([]byte(output))
}

func runCodeHandler(w http.ResponseWriter, r *http.Request) {
	var req models.RunCodeRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	if err := validateRunCodeRequest(req); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	// get dir path from request
	dirPath := getCoursePath(req.User, req.CourseID)

	for _, change := range req.Changes {
		// write content to file

		filePath := dirPath + "/" + change.FileName

		file, err := os.OpenFile(filePath, os.O_WRONLY|os.O_TRUNC, 0644)
		if err != nil {
			if os.IsNotExist(err) {
				http.Error(w, "File does not exist.", http.StatusBadRequest)
				output, _ := executeCmd([]string{"ls"}, dirPath)
				log.Printf("File %s does not exist. Files in folder: %v\n", filePath, output)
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

		content, err := url.QueryUnescape(change.Content)
		log.Printf("Received content: %s", content)
		if err != nil {
			http.Error(w, "Failed to decode content: "+err.Error(), http.StatusInternalServerError)
			return
		}

		// Write content to the file
		_, err = file.Write([]byte(content))
		if err != nil {
			http.Error(w, "Failed to write to file: "+err.Error(), http.StatusInternalServerError)
			return
		}
	}

	// Execute command and capture output
	output, err := executeCmd([]string{"dotnet", "test", "Cars.Test.csproj"}, dirPath)
	if err != nil {
		http.Error(w, "Failed to execute command: "+err.Error()+"\n"+output, http.StatusInternalServerError)
		return
	}

	// Return the output of the command in the response
	w.WriteHeader(http.StatusOK)
	w.Write([]byte(output))
}

func validateRunCodeRequest(req models.RunCodeRequest) error {
	if req.User == "" {
		return fmt.Errorf("User is required")
	}

	if req.CourseID == "" {
		return fmt.Errorf("CourseID is required")
	}

	if len(req.Changes) == 0 {
		return fmt.Errorf("Changes are required")
	}

	return nil
}

func getCoursePath(username string, courseID string) string {
	return fmt.Sprint("/tmp/", username, "/", courseID)
}

func getUserPath(username string) string {
	return fmt.Sprint("/tmp/", username)
}

func initializeUser(username string) {
	dirPath := getCoursePath(username, "testing-in-dotnet")

	// delete the dirPath
	cmd := exec.Command("rm", "-rf", dirPath)
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr

	if err := cmd.Run(); err != nil {
		log.Printf("Failed to delete directory: %v", err)
	}

	// clone the repo
	cmd = exec.Command("git", "clone", "https://github.com/kova98/course-testing-in-dotnet.git", dirPath)
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr

	if err := cmd.Run(); err != nil {
		log.Fatalf("Failed to clone repo: %v", err)
	}
}

func executeCmds(cmds [][]string, path string) (string, error) {
	var allOutput string
	for _, cmd := range cmds {
		output, err := executeCmd(cmd, path)
		if err != nil {
			return allOutput, err
		}
		allOutput += output + "\n"
	}

	return allOutput, nil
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
