package util

import (
	"os/exec"
)

func ExecuteCmd(name string, arg ...string) (string, error) {
	execCmd := exec.Command(name, arg...)

	// Capture both stdout and stderr
	output, err := execCmd.CombinedOutput()
	if err != nil {
		return string(output), err
	}

	return string(output), nil
}
