package handlers

import (
	"encoding/json"
	"github.com/kova98/codeinteractive/driver/models"
	"github.com/kova98/codeinteractive/driver/util"
	"net/http"
)

func RunCmdHandler(w http.ResponseWriter, r *http.Request) {
	var req models.RunCommandRequest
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
