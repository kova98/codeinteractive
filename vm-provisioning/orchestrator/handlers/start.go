package handlers

import (
	"encoding/json"
	"fmt"
	"github.com/kova98/codeinteractive/orchestrator/domain"
	"log"
	"net/http"
	"os/exec"
	"strings"
)

func NewStartHandler(containers *map[string]*domain.Container) *StartHandler {
	return &StartHandler{
		containers: containers,
		counter:    1,
	}
}

type StartHandler struct {
	containers *map[string]*domain.Container
	counter    int
}

type StartRequest struct {
	CourseId string
	UserId   string
}

func (h *StartHandler) Handle(w http.ResponseWriter, r *http.Request) {
	req := StartRequest{}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request body: "+err.Error(), http.StatusBadRequest)
		return
	}

	user := req.UserId // TODO: resolve user from auth token

	if containerExists(user) {
		if containerIsRunning(user) {
			log.Println("Container is already running")
			return
		}

		log.Println("Container exists but is not running. Starting it...")
		err := exec.Command("docker", "start", user).Run()
		if err != nil {
			http.Error(w, "Failed to start container: "+err.Error(), http.StatusInternalServerError)
		}
		return
	}

	// If doesn't exist, create and start it
	csPort, driverPort := h.getFreePorts()
	csBinding := fmt.Sprintf("%d:8080", csPort)
	driverBinding := fmt.Sprintf("%d:8081", driverPort)
	img := "kova98k/codeinteractive:driver" // TODO: resolve image from course ID
	network := "codeinteractive"

	log.Println("Creating and starting container for", user)

	o, err := exec.Command("docker", "run", "-d", "--name", user, "--network", network, "-p", csBinding, "-p", driverBinding, "-m", "400m", "--memory-swap", "1g", img).Output()
	if err != nil {
		errStr := fmt.Sprintf("Failed to execute command: %s\n%s", err.Error(), o)
		http.Error(w, errStr, http.StatusInternalServerError)
		return
	}
	output := strings.TrimSpace(string(o))

	log.Printf("Started container | user %s | id %s | code-server port %s | driver port %s", user, output, csBinding, driverBinding)

	// Store container info
	(*h.containers)[user] = &domain.Container{
		Id:             output,
		UserId:         user,
		CodeServerPort: csPort,
		DriverPort:     driverPort,
	}

	w.Write([]byte("Container started"))

}

func (h *StartHandler) getFreePorts() (int, int) {
	h.counter += 1
	return 1000 + h.counter, 2000 + h.counter
}

func containerIsRunning(name string) bool {
	out, err := exec.Command("docker", "ps", "--filter", fmt.Sprintf("name=%s", name), "--filter", "status=running", "--format", "{{.ID}}").Output()
	return err == nil && strings.TrimSpace(string(out)) != ""
}

// Check if the container exists (running or stopped)
func containerExists(name string) bool {
	out, err := exec.Command("docker", "ps", "-a", "--filter", fmt.Sprintf("name=%s", name), "--format", "{{.ID}}").Output()
	return err == nil && strings.TrimSpace(string(out)) != ""
}
func getContainerId(name string) (string, error) {
	out, err := exec.Command("docker", "inspect", "-f", "{{.Id}}", name).Output()
	if err != nil {
		return "", fmt.Errorf("container %s does not exist", name)
	}
	return strings.TrimSpace(string(out)), nil
}
