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
	"path/filepath"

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
	kernelBootArgs := fmt.Sprintf("ro console=ttyS0 noapic reboot=k panic=1 pci=off nomodules random.trust_cpu=on ip=%s::%s:%s::eth0:off", fcIP, tapIP, maskLong)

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

	// Fetch and prepare the filesystem for the VM
	fsPath := "/tmp/vm-filesystem"
	if err := fetchAndPrepareFilesystem(fsPath, sshKeyPath); err != nil {
		log.Fatalf("Failed to prepare filesystem: %v", err)
	}

	// Start the VM
	if err := startVM(fsPath, kernelBootArgs); err != nil {
		log.Fatalf("Failed to start VM: %v", err)
	}

	// Set up HTTP server
	http.HandleFunc("/run-code", func(w http.ResponseWriter, r *http.Request) {
		handleRunCode(w, r, sshKeyPath)
	})
	fmt.Println("Server is listening on port 8080...")
	if err := http.ListenAndServe(":8080", nil); err != nil {
		log.Fatalf("Failed to start HTTP server: %v", err)
	}
}

func helloWorld() {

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

func setupTAPDevice(tapDev, tapIP, mask string) error {
	// Delete existing TAP device if it exists
	if err := exec.Command("ip", "link", "del", tapDev).Run(); err != nil {
		// If the device doesn't exist, ignore the error
		fmt.Printf("TAP device %s does not exist, creating a new one.\n", tapDev)
	}

	// Create the TAP device
	if err := exec.Command("ip", "tuntap", "add", "dev", tapDev, "mode", "tap").Run(); err != nil {
		return fmt.Errorf("failed to create TAP device: %v", err)
	}

	// Enable proxy ARP for the TAP device
	if err := exec.Command("sysctl", fmt.Sprintf("net.ipv4.conf.%s.proxy_arp=1", tapDev)).Run(); err != nil {
		return fmt.Errorf("failed to enable proxy ARP on TAP device: %v", err)
	}

	// Disable IPv6 on the TAP device
	if err := exec.Command("sysctl", fmt.Sprintf("net.ipv6.conf.%s.disable_ipv6=1", tapDev)).Run(); err != nil {
		return fmt.Errorf("failed to disable IPv6 on TAP device: %v", err)
	}

	// Assign the IP address to the TAP device
	if err := exec.Command("ip", "addr", "add", fmt.Sprintf("%s/%s", tapIP, mask), "dev", tapDev).Run(); err != nil {
		return fmt.Errorf("failed to assign IP address to TAP device: %v", err)
	}

	// Bring up the TAP device
	if err := exec.Command("ip", "link", "set", "dev", tapDev, "up").Run(); err != nil {
		return fmt.Errorf("failed to bring up TAP device: %v", err)
	}

	return nil
}

func fetchAndPrepareFilesystem(fsPath, sshKeyPath string) error {
	// Create the directory for the filesystem
	if err := os.MkdirAll(fsPath, 0755); err != nil {
		return err
	}

	// Create an ext4 filesystem image
	ext4FilePath := filepath.Join(fsPath, "hello-rootfs.ext4")
	if err := createExt4Image(ext4FilePath); err != nil {
		return err
	}

	// Inject SSH public key into the VM filesystem
	if err := injectSSHKeyIntoVM(ext4FilePath, "/root/.ssh/authorized_keys", sshKeyPath+".pub"); err != nil {
		return err
	}

	return nil
}

func createExt4Image(ext4FilePath string) error {
	imageSize := "100M"

	// Create an empty file of the specified size
	if err := exec.Command("truncate", "-s", imageSize, ext4FilePath).Run(); err != nil {
		return err
	}

	// Format the empty file as an ext4 filesystem
	if err := exec.Command("mkfs.ext4", "-F", ext4FilePath).Run(); err != nil {
		return err
	}

	// Mount the ext4 image and prepare it
	mountDir := filepath.Join("/tmp", "mnt")
	if err := os.MkdirAll(mountDir, 0755); err != nil {
		return err
	}
	defer os.RemoveAll(mountDir)

	if err := exec.Command("sudo", "mount", "-o", "loop", ext4FilePath, mountDir).Run(); err != nil {
		return err
	}

	if err := exec.Command("sudo", "umount", mountDir).Run(); err != nil {
		return err
	}

	return nil
}

func injectSSHKeyIntoVM(ext4FilePath, targetPath, pubKeyPath string) error {
	mountDir := filepath.Join("/tmp", "mnt")
	if err := os.MkdirAll(mountDir, 0755); err != nil {
		return err
	}
	defer os.RemoveAll(mountDir)

	if err := exec.Command("sudo", "mount", "-o", "loop", ext4FilePath, mountDir).Run(); err != nil {
		return err
	}

	if err := os.MkdirAll(filepath.Join(mountDir, filepath.Dir(targetPath)), 0700); err != nil {
		return err
	}

	pubKeyData, err := os.ReadFile(pubKeyPath)
	if err != nil {
		return err
	}
	if err := os.WriteFile(filepath.Join(mountDir, targetPath), pubKeyData, 0600); err != nil {
		return err
	}

	if err := exec.Command("sudo", "umount", mountDir).Run(); err != nil {
		return err
	}

	return nil
}

func startVM(fsPath, kernelBootArgs string) error {
	//ext4FilePath := filepath.Join(fsPath, "rootfs.ext4")

	ext4FilePath := "hello-rootfs.ext4"

	networkCfg := firecracker.NetworkInterface{
		StaticConfiguration: &firecracker.StaticNetworkConfiguration{
			MacAddress:  fcMAC,
			HostDevName: tapDev,
		},
	}

	socketPath := "/tmp/firecracker.socket"
	os.Remove(socketPath)

	cfg := firecracker.Config{
		LogPath:           "",
		LogFifo:           "",
		LogLevel:          "",
		MetricsPath:       "",
		MetricsFifo:       "",
		KernelImagePath:   "./hello-vmlinux.bin",
		InitrdPath:        "",
		KernelArgs:        kernelBootArgs,
		Drives:            firecracker.NewDrivesBuilder(ext4FilePath).Build(),
		NetworkInterfaces: []firecracker.NetworkInterface{networkCfg},
		FifoLogWriter:     nil,
		VsockDevices:      nil,
		MachineCfg: models.MachineConfiguration{
			MemSizeMib: firecracker.Int64(256),
			VcpuCount:  firecracker.Int64(2),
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
		WithBin("firecracker").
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

	return m.Start(ctx)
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
