package main

import (
	"context"
	"encoding/json"
	"fmt"
	"github.com/firecracker-microvm/firecracker-go-sdk/client/models"
	log "github.com/sirupsen/logrus"
	"io/ioutil"
	"net/http"
	"os"
	"os/exec"
	"os/signal"
	"path/filepath"
	"syscall"

	"github.com/firecracker-microvm/firecracker-go-sdk"
)

// RequestBody defines the structure of the JSON body
type RequestBody struct {
	User       string `json:"user"`
	CourseID   string `json:"courseId"`
	CourseStep int    `json:"courseStep"`
	Changes    []struct {
		FileName string `json:"fileName"`
		Content  string `json:"content"`
	} `json:"changes"`
}

var (
	tapDev    = "fc-88-tap0"
	maskLong  = "255.255.255.252"
	maskShort = "30"
	fcIP      = "169.254.0.21"
	tapIP     = "169.254.0.22"
	fcMAC     = "02:FC:00:00:00:05"
)

func main() {
	// Define VM configuration
	sshKeyPath := "/tmp/firecracker_ssh_key"

	// Generate SSH key pair if it doesn't exist
	if err := generateSSHKeyPair(sshKeyPath); err != nil {
		log.Fatalf("Failed to generate SSH key pair: %v", err)
	}

	// Set up the kernel boot args
	kernelBootArgs := fmt.Sprintf("ro console=ttyS0 noapic reboot=k panic=1 pci=off random.trust_cpu=on ip=%s::%s:%s::eth0:off", fcIP, tapIP, maskLong)

	// Run the commands to set up the TAP device and network configuration
	commands := [][]string{
		{"ip", "link", "del", tapDev},
		{"ip", "tuntap", "add", "dev", tapDev, "mode", "tap"},
		{"sysctl", fmt.Sprintf("net.ipv4.conf.%s.proxy_arp=1", tapDev)},
		{"sysctl", fmt.Sprintf("net.ipv6.conf.%s.disable_ipv6=1", tapDev)},
		{"ip", "addr", "add", fmt.Sprintf("%s/%s", tapIP, maskShort), "dev", tapDev},
		{"ip", "link", "set", "dev", tapDev, "up"},
	}

	// Execute each command
	for _, cmd := range commands {
		if err := exec.Command(cmd[0], cmd[1:]...).Run(); err != nil {
			log.Fatalf("Failed to execute command: %v\n", cmd)
		}
	}

	fmt.Println("TAP device setup complete with the following kernel boot args:")
	fmt.Println(kernelBootArgs)

	// Start the VM
	m, err := startVM(kernelBootArgs)
	if err != nil {
		log.Fatalf("Failed to start VM: %v", err)
	}

	defer m.StopVMM()

	// Set up HTTP server
	//http.HandleFunc("/run-code", func(w http.ResponseWriter, r *http.Request) {
	//	handleRunCode(w, r, sshKeyPath)
	//})
	//fmt.Println("Server is listening on port 8080...")
	//if err := http.ListenAndServe(":8080", nil); err != nil {
	//	log.Fatalf("Failed to start HTTP server: %v", err)
	//}

	// Channel to listen for OS signals (interrupt, terminate)
	stop := make(chan os.Signal, 1)
	signal.Notify(stop, os.Interrupt, syscall.SIGTERM)

	<-stop
	fmt.Println("Shutting down server...")

}

func generateSSHKeyPair(sshKeyPath string) error {
	if _, err := os.Stat(sshKeyPath); os.IsNotExist(err) {
		fmt.Println("Generating SSH key pair...")
		if err := exec.Command("ssh-keygen", "-t", "rsa", "-b", "2048", "-f", sshKeyPath, "-N", "").Run(); err != nil {
			return fmt.Errorf("failed to generate SSH key pair: %v", err)
		}
	}
	return nil
}

func startVM(kernelBootArgs string) (*firecracker.Machine, error) {
	//ext4FilePath := filepath.Join(fsPath, "rootfs.ext4")

	ext4FilePath := "../../image.ext4"
	fcPath := "../../firecracker"
	kernelPath := "../../vmlinux-5.10.223"

	networkCfg := firecracker.NetworkInterface{
		StaticConfiguration: &firecracker.StaticNetworkConfiguration{
			MacAddress:  fcMAC,
			HostDevName: tapDev,
		},
	}

	socketPath := "/tmp/firecracker.socket"
	os.Remove(socketPath)

	cfg := firecracker.Config{
		VMID:              "fc",
		LogPath:           "",
		LogFifo:           "",
		LogLevel:          "",
		MetricsPath:       "",
		MetricsFifo:       "",
		KernelImagePath:   kernelPath,
		InitrdPath:        "",
		KernelArgs:        kernelBootArgs,
		Drives:            firecracker.NewDrivesBuilder(ext4FilePath).Build(),
		NetworkInterfaces: []firecracker.NetworkInterface{networkCfg},
		FifoLogWriter:     nil,
		VsockDevices:      nil,
		MachineCfg: models.MachineConfiguration{
			CPUTemplate:     models.CPUTemplateT2,
			MemSizeMib:      firecracker.Int64(256),
			TrackDirtyPages: false,
			VcpuCount:       firecracker.Int64(2),
		},
		DisableValidation: false,
		JailerCfg:         nil,
		NetNS:             "",
		ForwardSignals:    nil,
		Seccomp: firecracker.SeccompConfig{
			Enabled: false,
		},
		MmdsAddress: nil,
		MmdsVersion: "",
		Snapshot:    firecracker.SnapshotConfig{},
		SocketPath:  socketPath,
	}

	ctx := context.Background()
	cmd := firecracker.VMCommandBuilder{}.
		WithBin(fcPath).
		WithStdout(os.Stdout).
		WithStderr(os.Stderr).
		Build(ctx)

	logger := log.New()
	logger.SetLevel(log.DebugLevel)
	machineOpts := []firecracker.Opt{
		firecracker.WithLogger(log.NewEntry(logger)),
	}
	machineOpts = append(machineOpts, firecracker.WithProcessRunner(cmd))

	m, err := firecracker.NewMachine(ctx, cfg, machineOpts...)
	if err != nil {
		panic(fmt.Errorf("failed to create new machine: %v", err))
	}

	return m, m.Start(ctx)
}

func handleRunCode(w http.ResponseWriter, r *http.Request, sshKeyPath string) {
	var reqBody RequestBody
	if err := json.NewDecoder(r.Body).Decode(&reqBody); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	if err := processFilesAndExecute(reqBody.Changes, sshKeyPath); err != nil {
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
	sshUser := "root"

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
