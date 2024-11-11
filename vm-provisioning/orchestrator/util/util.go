package util

import (
	"fmt"
	"log"
	"os/exec"
)

func ExecuteCmd(name string, arg ...string) (string, error) {
	execCmd := exec.Command(name, arg...)

	// Capture both stdout and stderr
	output, err := execCmd.CombinedOutput()
	if err != nil {
		cmd := fmt.Sprintf("%s %s", name, arg)
		log.Printf("Failed to execute command: %v\n %s", cmd, err.Error())
		return string(output), err
	}

	return string(output), nil
}
