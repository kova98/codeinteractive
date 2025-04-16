package handlers

import (
	"encoding/json"
	"fmt"
	"github.com/kova98/codeinteractive/driver/models"
	"github.com/kova98/codeinteractive/driver/util"
	"log/slog"
	"net/http"
)

type InitUserHandler struct {
	l *slog.Logger
}

func NewInitUserHandler(l *slog.Logger) *InitUserHandler {
	return &InitUserHandler{l: l}
}

func (h *InitUserHandler) Handle(w http.ResponseWriter, r *http.Request) {
	var req models.InitUserRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	h.initializeCourseDir(req.User, req.Course)
}

func (h *InitUserHandler) initializeCourseDir(user, course string) {
	dirPath := util.GetCoursePath(user, course)

	// Remove all files, including hidden ones, from dirPath
	out, err := util.ExecuteCmd([]string{"bash", "-c", "rm -rf " + dirPath + "/* " + dirPath + "/.[!.]* " + dirPath + "/..?*"}, "")
	if err != nil {
		fmt.Printf("Failed to remove contents of directory %s: %v\n", dirPath, err)
	}

	token := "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"
	url := fmt.Sprintf("https://%s@github.com/kova98/course-%s.git", token, course)

	out, err = util.ExecuteCmd([]string{"git", "clone", "-v", url, dirPath}, "")
	if err != nil {
		h.l.Error("failed to clone repo", "error", err, "output", out)
	}

	out, err = util.ExecuteCmd([]string{"git", "fetch", "--all"}, dirPath)
	if err != nil {
		h.l.Error("failed to fetch repo", "error", err, "output", out)
	}

	if course != "dotnet-unit-testing" {
		return
	}

	// download dependencies right away to make running tests faster
	go func() {
		out, err := util.ExecuteCmd([]string{"dotnet", "restore"}, dirPath)
		if err != nil {
			h.l.Error("failed to restore dependencies", "error", err, "output", out)
		}
	}()
}
