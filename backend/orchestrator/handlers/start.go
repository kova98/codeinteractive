package handlers

import (
	"encoding/json"
	"fmt"
	"github.com/kova98/codeinteractive/orchestrator/domain"
	"log/slog"
	"net/http"
	"os/exec"
	"strings"
)

func NewStartHandler(containers *map[string]*domain.Container, l *slog.Logger) *StartHandler {
	return &StartHandler{
		containers: containers,
		counter:    1,
		l:          l,
	}
}

type StartHandler struct {
	containers *map[string]*domain.Container
	counter    int
	l          *slog.Logger
}

type StartRequest struct {
	CourseId string
	UserId   string
}

func (h *StartHandler) Handle(w http.ResponseWriter, r *http.Request) {
	req := StartRequest{}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.l.Error("failed to decode request body", "error", err)
		http.Error(w, "Invalid request body: "+err.Error(), http.StatusBadRequest)
		return
	}

	if strings.Trim(req.UserId, " ") == "" {
		h.l.Error("empty user ID")
		http.Error(w, "Invalid user ID", http.StatusBadRequest)
		return
	}

	user := req.UserId // TODO: resolve user from auth token

	if containerExists(user) {
		if containerIsRunning(user) {
			h.l.Info("container already running", "user", user)
			return
		}

		h.l.Info("handling start request 6")

		out, err := exec.Command("docker", "start", user).CombinedOutput()
		if err != nil {
			http.Error(w, "Failed to start container", http.StatusInternalServerError)
			h.l.Error("failed to start container", "error", err, "output", out)
		}

		h.l.Info("container started", "user", user, "output", out)

		return
	}

	// If doesn't exist, create and start it
	csPort, driverPort := h.getFreePorts()
	csBinding := fmt.Sprintf("%d:8080", csPort)
	driverBinding := fmt.Sprintf("%d:8081", driverPort)
	extensionsBinding := "/root/.local/share/code-server/extensions/:/root/.local/share/code-server/extensions/:ro"
	img := "kova98k/codeinteractive:driver" // TODO: resolve image from course ID
	network := "codeinteractive"

	out, err := exec.Command("docker", "run", "-d", "--name", user, "--network", network, "-p", csBinding, "-p", driverBinding, "-v", extensionsBinding, "-m", "800m", "--memory-swap", "1g", img).CombinedOutput()
	if err != nil {
		h.l.Error("failed to create and start container", "error", err, "output", out)
		return
	}

	// Output should be the container ID
	output := strings.TrimSpace(string(out))

	// Store container info
	(*h.containers)[user] = &domain.Container{
		Id:             output,
		UserId:         user,
		CodeServerPort: csPort,
		DriverPort:     driverPort,
	}

	h.l.Info("container started", "user", user, "containerId", output, "codeServerPort", csPort, "driverPort", driverPort)
	w.Write([]byte("Container started"))
}

func (h *StartHandler) getFreePorts() (int, int) {
	h.counter += 1
	return 1000 + h.counter, 2000 + h.counter
}

func containerIsRunning(name string) bool {
	// Use ^/ and $ to match the full container name exactly (Docker prepends / to names internally)
	pattern := fmt.Sprintf("^/%s$", name)
	cmd := exec.Command("docker", "ps", "--no-trunc", "--filter", fmt.Sprintf("name=%s", pattern), "--filter", "status=running", "--format", "{{.ID}}")

	out, err := cmd.Output()
	return err == nil && strings.TrimSpace(string(out)) != ""
}

// Check if the container exists (running or stopped)
func containerExists(name string) bool {
	out, err := exec.Command("docker", "ps", "-a", "--filter", fmt.Sprintf("name=%s", name), "--format", "{{.ID}}").Output()
	return err == nil && strings.TrimSpace(string(out)) != ""
}
