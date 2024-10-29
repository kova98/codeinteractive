package main

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os/exec"
)

type Container struct {
	Id             string
	CodeServerPort int
	DriverPort     int
}

var activeContainers = make(map[string]Container)

func main() {

	// The orchestrator service is responsible for:
	// - starting and stopping docker containers and assigning free ports
	// - keeping track of all active containers and their ports
	// - routing user requests to the appropriate container

	// The orchestrator service should have the following endpoints:
	//

	http.HandleFunc("/start", startHandler)

	log.Println("Server is listening on port 8080...")
	log.Fatal(http.ListenAndServe(":8080", nil))
}

type StartRequest struct {
	CourseId string
	UserId   string
}

func startHandler(rw http.ResponseWriter, r *http.Request) {
	req := StartRequest{}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(rw, "Invalid request body: "+err.Error(), http.StatusBadRequest)
		return
	}

	user := req.UserId // TODO: resolve user from auth token
	csPort, driverPort := getFreePorts()
	csBinding := fmt.Sprintf("%d:8080", csPort)
	driverBinding := fmt.Sprintf("%d:8081", driverPort)
	img := "kova98k/codeinteractive:dotnet" // TODO: resolve image from course ID

	// Start docker container if it doesn't exist
	if _, ok := activeContainers[user]; !ok {
		output, err := executeCmds([][]string{
			{"docker", "run", "-d", "-p", csBinding, "-p", driverBinding, img},
		})
		if err != nil {
			http.Error(rw, "Failed to execute command: "+err.Error(), http.StatusInternalServerError)
			return
		}

		// Store container info
		activeContainers[user] = Container{
			Id:             output,
			CodeServerPort: csPort,
			DriverPort:     driverPort,
		}

		rw.Write([]byte("Container started"))
	}

	rw.WriteHeader(http.StatusOK)
}

var counter int = 0

func getFreePorts() (int, int) {
	counter += 1
	return 1000 + counter, 2000 + counter
}

func executeCmds(cmds [][]string) (string, error) {
	var allOutput string
	for _, cmd := range cmds {
		output, err := executeCmd(cmd)
		if err != nil {
			return allOutput, err
		}
		allOutput += output + "\n"
	}

	return allOutput, nil
}

func executeCmd(cmd []string) (string, error) {
	execCmd := exec.Command(cmd[0], cmd[1:]...)

	// Capture both stdout and stderr
	output, err := execCmd.CombinedOutput()
	if err != nil {
		log.Printf("Failed to execute command: %v\n %s", cmd, err.Error())
		return string(output), err
	}

	return string(output), nil
}
