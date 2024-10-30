package util

import (
	"log"
	"os/exec"
)

func ExecuteCmd(cmd []string) (string, error) {
	execCmd := exec.Command(cmd[0], cmd[1:]...)

	// Capture both stdout and stderr
	output, err := execCmd.CombinedOutput()
	if err != nil {
		log.Printf("Failed to execute command: %v\n %s", cmd, err.Error())
		return string(output), err
	}

	return string(output), nil
}
