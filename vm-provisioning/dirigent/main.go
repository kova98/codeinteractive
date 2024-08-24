package main

import (
	"context"
	"fmt"
	"github.com/firecracker-microvm/firecracker-go-sdk/client/models"
	"log"
	"os"
	"os/exec"
	"path/filepath"
	"time"

	"github.com/firecracker-microvm/firecracker-go-sdk"
)

func main() {
	// Define VM configuration
	vmID := "example-vm"
	socketPath := fmt.Sprintf("/tmp/%s.socket", vmID)

	// Fetch and prepare the filesystem for the VM
	repoURL := "https://example.com/repo.git" // Replace with your repository URL
	fsPath := "/tmp/vm-filesystem"
	if err := fetchAndPrepareFilesystem(repoURL, fsPath); err != nil {
		log.Fatalf("Failed to prepare filesystem: %v", err)
	}

	// Start the VM
	if err := startVM(vmID, socketPath, fsPath); err != nil {
		log.Fatalf("Failed to start VM: %v", err)
	}

	// Sleep for a while to simulate VM running
	time.Sleep(30 * time.Second)

	// Stop the VM
	if err := stopVM(socketPath); err != nil {
		log.Fatalf("Failed to stop VM: %v", err)
	}

	fmt.Println("VM stopped successfully")
}

func fetchAndPrepareFilesystem(repoURL, fsPath string) error {
	// Create the directory for the filesystem
	if err := os.MkdirAll(fsPath, 0755); err != nil {
		return err
	}

	// Clone the repository to the filesystem directory
	repoClonePath := filepath.Join(fsPath, "repo")
	//cmd := exec.Command("git", "clone", repoURL, repoClonePath)
	//cmd.Stdout = os.Stdout
	//cmd.Stderr = os.Stderr
	//if err := cmd.Run(); err != nil {
	//	return err
	//}

	if err := os.MkdirAll(repoClonePath, 0755); err != nil {
		return err
	}

	// Create an ext4 filesystem image
	ext4FilePath := filepath.Join(fsPath, "rootfs.ext4")
	if err := createExt4Image(repoClonePath, ext4FilePath); err != nil {
		return err
	}

	return nil
}

func createExt4Image(sourceDir, ext4FilePath string) error {
	imageSize := "100M"

	// Create an empty file of the specified size
	cmd := exec.Command("truncate", "-s", imageSize, ext4FilePath)
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	if err := cmd.Run(); err != nil {
		return err
	}

	// Format the empty file as an ext4 filesystem
	cmd = exec.Command("mkfs.ext4", "-F", ext4FilePath)
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	if err := cmd.Run(); err != nil {
		return err
	}

	// Create a temporary mount point
	mountDir := filepath.Join("/tmp", "mnt")
	if err := os.MkdirAll(mountDir, 0755); err != nil {
		return err
	}

	// Mount the ext4 image
	cmd = exec.Command("sudo", "mount", "-o", "loop", ext4FilePath, mountDir)
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	if err := cmd.Run(); err != nil {
		return err
	}

	// Copy the files from the source directory to the mounted ext4 image
	cmd = exec.Command("sudo", "cp", "-r", filepath.Join(sourceDir, "."), mountDir)
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	if err := cmd.Run(); err != nil {
		cmd = exec.Command("sudo", "umount", mountDir)
		cmd.Stdout = os.Stdout
		cmd.Stderr = os.Stderr
		_ = cmd.Run()
		return err
	}

	// Unmount the ext4 image
	cmd = exec.Command("sudo", "umount", mountDir)
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	if err := cmd.Run(); err != nil {
		return err
	}

	return nil
}

func startVM(vmID, socketPath, fsPath string) error {
	var memSizeMib int64 = 256
	ext4FilePath := filepath.Join(fsPath, "rootfs.ext4")

	cfg := firecracker.Config{
		SocketPath:      socketPath,
		KernelImagePath: "./hello-vmlinux.bin",
		Drives:          firecracker.NewDrivesBuilder(ext4FilePath).Build(),
		MachineCfg: models.MachineConfiguration{
			MemSizeMib: &memSizeMib,
			VcpuCount:  firecracker.Int64(1),
		},
	}

	// stdout will be directed to this file
	stdoutPath := "/tmp/stdout.log"
	stdout, err := os.OpenFile(stdoutPath, os.O_CREATE|os.O_APPEND|os.O_WRONLY, 0644)
	if err != nil {
		panic(fmt.Errorf("failed to create stdout file: %v", err))
	}

	// stderr will be directed to this file
	stderrPath := "/tmp/stderr.log"
	stderr, err := os.OpenFile(stderrPath, os.O_CREATE|os.O_APPEND|os.O_WRONLY, 0644)
	if err != nil {
		panic(fmt.Errorf("failed to create stderr file: %v", err))
	}

	ctx := context.Background()
	// build our custom command that contains our two files to
	// write to during process execution
	cmd := firecracker.VMCommandBuilder{}.
		WithBin("firecracker").
		WithSocketPath(socketPath).
		WithStdout(stdout).
		WithStderr(stderr).
		Build(ctx)

	m, err := firecracker.NewMachine(ctx, cfg, firecracker.WithProcessRunner(cmd))
	if err != nil {
		panic(fmt.Errorf("failed to create new machine: %v", err))
	}

	defer os.Remove(cfg.SocketPath)

	return m.Start(ctx)
}

//func startVM(vmID, socketPath, fsPath string) error {
//	// Define the Firecracker machine configuration
//
//	var vcpuCount int64 = 2
//	var memSizeMib int64 = 256
//	smt := false
//
//	isRootDevice := true
//	isReadOnly := false
//
//	cfg := firecracker.Config{
//		SocketPath:      socketPath,
//		KernelImagePath: "./hello-vmlinux.bin",
//		Seccomp: firecracker.SeccompConfig{
//			Enabled: true,
//		},
//		MachineCfg: models.MachineConfiguration{
//			VcpuCount:  &vcpuCount,
//			MemSizeMib: &memSizeMib,
//			Smt:        &smt,
//		},
//		Drives: []models.Drive{
//			{
//				DriveID:      &vmID,
//				IsRootDevice: &isRootDevice,
//				IsReadOnly:   &isReadOnly,
//				PathOnHost:   &fsPath,
//			},
//		},
//	}
//
//	// Create a context with a timeout to control VM lifecycle
//	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
//	defer cancel()
//
//	// Initialize and start the Firecracker VM
//	m, err := firecracker.NewMachine(ctx, cfg)
//	if err != nil {
//		return err
//	}
//
//	return m.Start(ctx)
//}

func stopVM(socketPath string) error {
	// Stop the VM by sending a signal to Firecracker
	return exec.Command("kill", "-SIGTERM", fmt.Sprintf("%d", getFirecrackerPID(socketPath))).Run()
}

func getFirecrackerPID(socketPath string) int {
	// Placeholder function to get the Firecracker PID
	// You should implement proper logic to retrieve the actual PID
	return 1234 // Replace with actual PID retrieval logic
}
