package handlers

import (
	"encoding/json"
	"fmt"
	"github.com/kova98/codeinteractive/orchestrator/domain"
	"github.com/kova98/codeinteractive/orchestrator/util"
	"log"
	"net/http"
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
	csPort, driverPort := getFreePorts()
	csBinding := fmt.Sprintf("%d:8080", csPort)
	driverBinding := fmt.Sprintf("%d:8081", driverPort)
	img := "kova98k/codeinteractive:dotnet" // TODO: resolve image from course ID
	network := "codeinteractive"

	// Start docker container if it doesn't exist
	if _, ok := (*h.containers)[user]; !ok {
		output, err := util.ExecuteCmd([]string{
			"docker", "run", "-d", "--name", user, "--network", network, "-p", csBinding, "-p", driverBinding, "-m", "400m", "--memory-swap", "1g", img})
		if err != nil {
			http.Error(w, "Failed to execute command: "+err.Error(), http.StatusInternalServerError)
			return
		}

		log.Printf("Started container | user %s | id %s | code-server port %s | driver port %s", user, strings.TrimSpace(output), csBinding, driverBinding)

		// Store container info
		(*h.containers)[user] = &domain.Container{
			Id:             strings.TrimSpace(output),
			UserId:         user,
			CodeServerPort: csPort,
			DriverPort:     driverPort,
		}

		w.Write([]byte("Container started"))
	}
}

var counter int = 0

func getFreePorts() (int, int) {
	counter += 1
	return 1000 + counter, 2000 + counter
}
