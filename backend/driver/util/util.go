package util

import (
	"fmt"
	"os"
	"os/exec"
	"strings"
)

func ExecuteCmds(cmds [][]string, path string) (string, error) {
	var allOutput string
	for _, cmd := range cmds {
		output, err := ExecuteCmd(cmd, path)
		allOutput += output + "\n"

		if err != nil {
			return allOutput, err
		}
	}

	return allOutput, nil
}

func ExecuteCmd(cmd []string, path string) (string, error) {
	execCmd := exec.Command(cmd[0], cmd[1:]...)
	execCmd.Dir = path
	// Workaround for issue: https://github.com/coder/code-server/issues/6977
	execCmd.Env = append(os.Environ(), "VSCODE_IPC_HOOK_CLI="+getIpcHook())

	// This should speed up dotnet test: https://github.com/NuGet/Home/issues/13062
	execCmd.Env = append(execCmd.Env, "DOTNET_CLI_TELEMETRY_OPTOUT=true", "DOTNET_NUGET_SIGNATURE_VERIFICATION=false")

	// Capture both stdout and stderr
	output, err := execCmd.CombinedOutput()
	if err != nil {
		return string(output), err
	}

	return string(output), nil
}

// Gets the path of the latest vscode socket
func getIpcHook() string {
	vscodeIPCHook, err := exec.Command("bash", "-c", "ls -1t /tmp/vscode-ipc*.sock | head -1").Output()
	if err != nil {
		fmt.Println("Error fetching VSCODE_IPC_HOOK_CLI:", err)
		return ""
	}

	return strings.TrimSpace(string(vscodeIPCHook))
}

func GetCoursePath(username string, courseID string) string {
	return fmt.Sprint("/tmp/", username, "/", courseID)
}
