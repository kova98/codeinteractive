package handlers

import (
	"encoding/json"
	"github.com/kova98/codeinteractive/driver/models"
	"github.com/kova98/codeinteractive/driver/util"
	"log/slog"
	"net/http"
)

type ChangeStepHandler struct {
	l *slog.Logger
}

func NewChangeStepHandler(l *slog.Logger) *ChangeStepHandler {
	return &ChangeStepHandler{l: l}
}
func (h *ChangeStepHandler) Handle(w http.ResponseWriter, r *http.Request) {
	var req models.ChangeStepRequest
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
		h.l.Error("change step: failed to execute command", "error", err, "output", output)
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
