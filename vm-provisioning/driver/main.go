package main

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/exec"
	"strings"
)

func main() {
	mux := http.NewServeMux()
	mux.Handle("/run-cmd", CORS(http.HandlerFunc(runCmdHandler)))
	mux.Handle("/change-step", CORS(http.HandlerFunc(changeStepHandler)))
	mux.Handle("/init-course", CORS(http.HandlerFunc(initUserHandler)))

	log.Println("Server is listening on port 8081...")
	log.Fatal(http.ListenAndServe(":8081", mux))
}

func initUserHandler(w http.ResponseWriter, r *http.Request) {
	var req InitUserRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	initializeCourseDir(req.User, req.Course)
}

func runCmdHandler(w http.ResponseWriter, r *http.Request) {
	log.Println("runCmdHandler")
	var req RunCommandRequest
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
	var req ChangeStepRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	// this needs to be set: VSCODE_IPC_HOOK_CLI=`ls -1t /run/user/$(id -u)/vscode-ipc*.sock | head -1` code-server -r a
	dirPath := getCoursePath(req.User, req.CourseID)
	file := dirPath + "/" + req.OpenFile
	output, err := executeCmds([][]string{
		{"git", "checkout", "-f", req.CourseStep},
		{"git", "reset", "--hard", "origin/" + req.CourseStep},
		{"code-server", file},
	}, dirPath)
	if err != nil {
		http.Error(w, "Failed to execute command: "+err.Error()+"\n"+output, http.StatusInternalServerError)
		return
	}

	// Return the output of the command in the response
	w.WriteHeader(http.StatusOK)
	w.Write([]byte(output))
}

// Workaround for issue: https://github.com/coder/code-server/issues/6977
//
// Gets the path of the latest vscode socket
func getIpcHook() string {
	vscodeIPCHook, err := exec.Command("bash", "-c", "ls -1t /tmp/vscode-ipc*.sock | head -1").Output()
	if err != nil {
		fmt.Println("Error fetching VSCODE_IPC_HOOK_CLI:", err)
		return ""
	}

	return strings.TrimSpace(string(vscodeIPCHook))
}

func getCoursePath(username string, courseID string) string {
	return fmt.Sprint("/tmp/", username, "/", courseID)
}

func getUserPath(username string) string {
	return fmt.Sprint("/tmp/", username)
}

func initializeCourseDir(user, course string) {
	dirPath := getCoursePath(user, course)

	// Remove all files, including hidden ones, from dirPath
	cmd := exec.Command("bash", "-c", "rm -rf "+dirPath+"/* "+dirPath+"/.[!.]* "+dirPath+"/..?*")
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr

	if err := cmd.Run(); err != nil {
		fmt.Printf("Failed to remove contents of directory %s: %v\n", dirPath, err)
	}

	token := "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"
	url := fmt.Sprintf("https://%s@github.com/kova98/course-testing-in-dotnet.git", token)

	// clone the repo
	cmd = exec.Command("git", "clone", "-v", url, dirPath)
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr

	// TODO: make all commands write to stdout and stderr, add logging for EVERYTHING

	log.Println("Cloning repo: ", url)
	if err := cmd.Run(); err != nil {
		log.Fatalf("Failed to clone repo: %v", err)
	}

	// fetch
	out, err := executeCmd([]string{"git", "fetch", "--all"}, dirPath)
	if err != nil {
		log.Printf("Failed to fetch: %s\n%s", err, out)
	}

	// download dependencies right away to make running tests faster
	go func() {
		log.Println("Downloading dependencies...")
		rCmd := exec.Command("dotnet", "restore", "preload.csproj")
		rCmd.Dir = dirPath
		rCmd.Stdout = os.Stdout
		rCmd.Stderr = os.Stderr

		if err := rCmd.Run(); err != nil {
			log.Printf("Failed to run dotnet restore: %v\n", err)
		}
	}()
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
	execCmd.Env = append(os.Environ(), "VSCODE_IPC_HOOK_CLI="+getIpcHook())

	// Capture both stdout and stderr
	output, err := execCmd.CombinedOutput()
	if err != nil {
		log.Printf("Failed to execute command: %v\nError: %s\nOutput: %s", cmd, err.Error(), string(output))
		return string(output), err
	}

	return string(output), nil
}
