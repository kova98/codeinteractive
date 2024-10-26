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
	mux.Handle("/run-cmd", middleware.CORS(http.HandlerFunc(runCmdHandler)))
	mux.Handle("/change-step", middleware.CORS(http.HandlerFunc(changeStepHandler)))

	log.Println("Server is listening on port 8081...")
	log.Fatal(http.ListenAndServe(":8081", mux))
}

func runCmdHandler(w http.ResponseWriter, r *http.Request) {
	var req models.RunCommandRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	dirPath := getCoursePath(req.User, req.CourseID)
	output, err := executeCmd(req.Command, dirPath)
	if err != nil {
		http.Error(w, "Failed to execute command: "+err.Error()+"\n"+output, http.StatusInternalServerError)
		return
	}

	// Return the output of the command in the response
	w.WriteHeader(http.StatusOK)
	w.Write([]byte(output))
}

func changeStepHandler(w http.ResponseWriter, r *http.Request) {
	var req models.ChangeStepRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	dirPath := getCoursePath(req.User, req.CourseID)
	//file := dirPath + "/" + req.OpenFile
	output, err := executeCmds([][]string{
		{"git", "checkout", "-f", req.CourseStep},
		{"git", "reset", "--hard", "origin/" + req.CourseStep},
		//{"code-server", file},
	}, dirPath)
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

	token := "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"
	url := fmt.Sprintf("https://%s@github.com/kova98/course-testing-in-dotnet.git", token)

	// clone the repo
	cmd = exec.Command("git", "clone", "-v", url, dirPath)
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
