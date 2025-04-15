package handlers

import (
	"context"
	"fmt"
	"github.com/firecracker-microvm/firecracker-go-sdk"
	"github.com/firecracker-microvm/firecracker-go-sdk/client/models"
	log "github.com/sirupsen/logrus"
	"os"
	"os/exec"
)

var (
	tapDev    = "fc-88-tap0"
	maskLong  = "255.255.255.252"
	maskShort = "30"
	fcIP      = "169.254.0.21"
	tapIP     = "169.254.0.22"
	fcMAC     = "02:FC:00:00:00:05"
)

type MachineRunner struct {
}

func (h MachineRunner) RunVM() *firecracker.Machine {

	fmt.Println("Setting up TAP device...")

	kernelBootArgs := fmt.Sprintf("ro console=ttyS0 noapic reboot=k panic=1 pci=off random.trust_cpu=on ip=%s::%s:%s::eth0:off", fcIP, tapIP, maskLong)

	networkSetup := [][]string{
		{"ip", "tuntap", "add", "dev", tapDev, "mode", "tap"},
		{"sysctl", fmt.Sprintf("net.ipv4.conf.%s.proxy_arp=1", tapDev)},
		{"sysctl", fmt.Sprintf("net.ipv6.conf.%s.disable_ipv6=1", tapDev)},
		{"ip", "addr", "add", fmt.Sprintf("%s/%s", tapIP, maskShort), "dev", tapDev},
		{"ip", "link", "set", "dev", tapDev, "up"},
	}

	// Check if the device exists before deleting it
	checkCmd := exec.Command("ip", "link", "show", tapDev)
	if err := checkCmd.Run(); err == nil {
		// Device exists, so add the delete command
		networkSetup = append([][]string{{"ip", "link", "del", tapDev}}, networkSetup...)
	}

	for _, cmd := range networkSetup {
		cmdExec := exec.Command(cmd[0], cmd[1:]...)
		cmdExec.Stdout = os.Stdout
		cmdExec.Stderr = os.Stderr
		if err := cmdExec.Run(); err != nil {
			log.Fatalf("Failed to execute command: %v\n", cmd)
		}
	}

	fmt.Println("TAP device setup complete.")
	fmt.Println("Kernel boot args:")
	fmt.Println(kernelBootArgs)
	fmt.Println("Starting VM...")

	// Start the VM
	m, err := startVM(kernelBootArgs)
	if err != nil {
		log.Fatalf("Failed to start VM: %v", err)
	}

	return m
}

func startVM(kernelBootArgs string) (*firecracker.Machine, error) {

	// TODO: make configurable?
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
		LogLevel:          "Debug",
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
