package handlers

import (
	"encoding/json"
	"fmt"
	"io/ioutil"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
)

type RunCodeHandler struct {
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

func (h RunCodeHandler) Handle(w http.ResponseWriter, r *http.Request) {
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

	tmpDir, err := ioutil.TempDir("", "vm-files")
	if err != nil {
		return err
	}
	defer os.RemoveAll(tmpDir)

	for _, change := range changes {
		filePath := filepath.Join(tmpDir, change.FileName)
		if err := ioutil.WriteFile(filePath, []byte(change.Content), 0644); err != nil {
			return err
		}
	}

	scpCmd := exec.Command("scp", "-i", sshKeyPath, "-o", "StrictHostKeyChecking=no", "-r", tmpDir+"/.", fmt.Sprintf("%s@%s:/root/", sshUser, vmIP))
	scpCmd.Stdout = os.Stdout
	scpCmd.Stderr = os.Stderr
	if err := scpCmd.Run(); err != nil {
		return err
	}

	sshCmd := exec.Command("ssh", "-i", sshKeyPath, "-o", "StrictHostKeyChecking=no", fmt.Sprintf("%s@%s", sshUser, vmIP), "ls -l /root/")
	sshCmd.Stdout = os.Stdout
	sshCmd.Stderr = os.Stderr

	if err := sshCmd.Run(); err != nil {
		return err
	}

	return nil
}
