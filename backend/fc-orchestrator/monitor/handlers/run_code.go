package handlers

import (
	"encoding/json"
	"fmt"
	log "github.com/sirupsen/logrus"
	"net/http"
	"os"
	"os/exec"
)

type CodeRunner struct {
	SshKeyPath string
}

type RunCodeRequest struct {
	User       string `json:"user"`
	CourseID   string `json:"courseId"`
	CourseStep int    `json:"courseStep"`
	Changes    []struct {
		FileName string `json:"fileName"`
		Content  string `json:"content"`
	} `json:"changes"`
}

func NewCodeRunner(sshKeyPath string) *CodeRunner {
	cmd := exec.Command("chmod", "600", sshKeyPath)
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	if err := cmd.Run(); err != nil {
		log.Fatalf("Failed to set permission for ssh key: %v\n", cmd)
	}

	return &CodeRunner{SshKeyPath: sshKeyPath}
}

func (h *CodeRunner) HandleRunCode(w http.ResponseWriter, r *http.Request) {
	var reqBody RunCodeRequest
	if err := json.NewDecoder(r.Body).Decode(&reqBody); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	if err := processFilesAndExecute(reqBody.Changes, h.SshKeyPath); err != nil {
		http.Error(w, "Failed to process files or execute command", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusOK)
	w.Write([]byte("Code executed successfully\n"))
}

func processFilesAndExecute(changes []struct {
	FileName string `json:"fileName"`
	Content  string `json:"content"`
}, sshKeyPath string) error {
	vmIP := "169.254.0.21"
	sshUser := "user"
	dirPath := "../../tests/"
	destPath := "/tmp/"

	if _, err := os.Stat(dirPath); os.IsNotExist(err) {
		log.Fatalf("Source directory does not exist")
	}

	cmds := [][]string{
		{"ls", "-l", dirPath},
		{"ssh", "-i", sshKeyPath, "-o", "StrictHostKeyChecking=no", fmt.Sprintf("%s@%s", sshUser, vmIP), "mkdir -p " + destPath},
		{"scp", "-i", sshKeyPath, "-o", "StrictHostKeyChecking=no", "-r", dirPath, fmt.Sprintf("%s@%s:%s", sshUser, vmIP, destPath)},
		{"ssh", "-i", sshKeyPath, "-o", "StrictHostKeyChecking=no", fmt.Sprintf("%s@%s", sshUser, vmIP), "sudo dotnet test"},
	}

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
