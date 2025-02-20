package main

import (
	"encoding/json"
	"fmt"
	"github.com/kova98/codeinteractive/driver/handlers"
	"github.com/kova98/codeinteractive/driver/util"
	"log"
	"log/slog"
	"net/http"
	"os"
	"os/exec"
)

func main() {
	logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	submitTestHandler := handlers.NewSubmitTestHandler(logger)
	submitRunHandler := handlers.NewSubmitRunHandler(logger)

	mux := http.NewServeMux()
	mux.Handle("/submit/test", http.HandlerFunc(submitTestHandler.Handle))
	mux.Handle("/submit/run", http.HandlerFunc(submitRunHandler.Handle))

	// TODO: Remove CORS. This should be called from the backend, not exposed to the browser
	mux.Handle("/run-cmd", CORS(http.HandlerFunc(runCmdHandler)))
	mux.Handle("/change-step", CORS(http.HandlerFunc(changeStepHandler)))
	mux.Handle("/init-course", CORS(http.HandlerFunc(initUserHandler)))

	log.Println("Server is listening on port 8081...")
	log.Fatal(http.ListenAndServe(":8081", mux))
}

func initUserHandler(w http.ResponseWriter, r *http.Request) {
	var req InitUserRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	initializeCourseDir(req.User, req.Course)
}

func runCmdHandler(w http.ResponseWriter, r *http.Request) {
	log.Println("runCmdHandler")
	var req RunCommandRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	dirPath := util.GetCoursePath(req.User, req.CourseID)

	// If the command fails, we still want to return the output, so the error is irrelevant
	output, _ := util.ExecuteCmd(req.Command, dirPath)

	// Return the output of the command in the response
	w.WriteHeader(http.StatusOK)
	w.Write([]byte(output))
}

func changeStepHandler(w http.ResponseWriter, r *http.Request) {
	var req ChangeStepRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	dirPath := util.GetCoursePath(req.User, req.CourseID)
	file := dirPath + "/" + req.OpenFile
	output, err := util.ExecuteCmds([][]string{
		{"git", "checkout", "-f", req.CourseStep},
		{"git", "reset", "--hard", "origin/" + req.CourseStep},
		{"code-server", file},
		// TODO: revisit this
		//{"dotnet", "restore"},
	}, dirPath)
	if err != nil {
		http.Error(w, "Failed to execute command: "+err.Error()+"\n"+output, http.StatusInternalServerError)
		return
	}

	// Clean the directory, but dont run it on the old course (not sure how it will affect performance)
	if req.CourseID != "dotnet-unit-testing" {
		output, err = util.ExecuteCmds([][]string{
			{"git", "clean", "-f"},
		}, dirPath)
		if err != nil {
			http.Error(w, "Failed to execute command: "+err.Error()+"\n"+output, http.StatusInternalServerError)
			return
		}

	}

	// Return the output of the command in the response
	w.WriteHeader(http.StatusOK)
	w.Write([]byte(output))
}

func initializeCourseDir(user, course string) {
	dirPath := util.GetCoursePath(user, course)

	// Remove all files, including hidden ones, from dirPath
	cmd := exec.Command("bash", "-c", "rm -rf "+dirPath+"/* "+dirPath+"/.[!.]* "+dirPath+"/..?*")
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr

	if err := cmd.Run(); err != nil {
		fmt.Printf("Failed to remove contents of directory %s: %v\n", dirPath, err)
	}

	token := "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"
	url := fmt.Sprintf("https://%s@github.com/kova98/course-%s.git", token, course)

	// clone the repo
	cmd = exec.Command("git", "clone", "-v", url, dirPath)
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr

	// TODO: make all commands write to stdout and stderr, add logging for EVERYTHING

	log.Println("Cloning repo: ", url)
	if err := cmd.Run(); err != nil {
		log.Fatalf("Failed to clone repo: %v", err)
	}

	// fetch
	out, err := util.ExecuteCmd([]string{"git", "fetch", "--all"}, dirPath)
	if err != nil {
		log.Printf("Failed to fetch: %s\n%s", err, out)
	}

	if course != "dotnet-unit-testing" {
		return
	}

	// download dependencies right away to make running tests faster
	go func() {
		log.Println("Restoring...")
		out, err := util.ExecuteCmd([]string{"dotnet", "restore"}, dirPath)
		if err != nil {
			log.Printf("Failed to restore: %s\n%s", err, out)
		}
	}()
}
