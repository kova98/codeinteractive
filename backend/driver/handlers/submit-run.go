package handlers

import (
	"encoding/json"
	"fmt"
	"log/slog"
	"net/http"
	"os"
	"path"
	"regexp"
	"strings"

	"github.com/kova98/codeinteractive/driver/models"
	"github.com/kova98/codeinteractive/driver/util"
)

type SubmitRunHandler struct {
	l *slog.Logger
}

func NewSubmitRunHandler(l *slog.Logger) *SubmitRunHandler {
	return &SubmitRunHandler{l: l}
}

func (h *SubmitRunHandler) Handle(w http.ResponseWriter, r *http.Request) {
	var req models.SubmitRunRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		h.l.Error("failed to decode request body", "error", err)
		util.BadRequest(w, "Invalid request body")
		return
	}

	h.l.Info("handling submit run request", "user", req.User, "courseId", req.CourseID, "checksCount", len(req.Checks))

	dirPath := util.GetCoursePath(req.User, req.CourseID)
	response := models.SubmitRunResponse{}

	// Do FileExists and DirectoryExists checks
	for _, check := range req.Checks {
		if check.Type == "FileExists" || check.Type == "DirectoryExists" {
			if check.File == "" {
				h.l.Error(fmt.Sprintf("empty name in %s check", check.Type))
				util.BadRequest(w, fmt.Sprintf("Empty name in %s check", check.Type))
				return
			}

			_, err := os.Stat(path.Join(dirPath, check.File))
			exists := err == nil || !os.IsNotExist(err)

			if !exists {
				h.l.Info("check:"+check.Type, "ok", false, "file", check.File)
				response.FailedChecks = append(response.FailedChecks, check)
				if check.Message == "" {
					check.Message = "Expected " + check.File + " to exist"
				}
				response.Errors = append(response.Errors, check.Message)
			}
		}
	}

	if len(response.FailedChecks) > 0 {
		util.Ok(w, response)
		return
	}

	// Do FileContains checks before running any other checks
	for _, check := range req.Checks {
		if check.Type == "FileContains" {
			if check.File == "" {
				h.l.Error("empty file name in FileContains check")
				util.BadRequest(w, "Empty file name in FileContains check")
				return
			}

			data, err := os.ReadFile(path.Join(dirPath, check.File))
			if err != nil {
				h.l.Error("failed to read file for FileContains check", "error", err, "file", check.File)
				util.BadRequest(w, "Failed to read file: "+err.Error())
				return
			}

			matched, _ := regexp.MatchString(check.Value, string(data))

			if check.Invert {
				matched = !matched
			}

			if !matched {
				h.l.Info("check:FileContains", "ok", false, "file", check.File, "pattern", check.Value)
				response.FailedChecks = append(response.FailedChecks, check)
				if check.Message == "" {
					check.Message = "Expected " + check.File + " to contain: " + check.Value
				}
				response.Errors = append(response.Errors, check.Message)
			}
		}
	}

	if len(response.FailedChecks) > 0 {
		util.Ok(w, response)
		return
	}

	built := false

	// Do Builds check
	for _, check := range req.Checks {
		if check.Type == "Builds" {
			output, err := util.ExecuteCmds([][]string{{"dotnet", "build"}}, dirPath)
			if err == nil { // build passed
				built = true
				break
			}

			response.FailedChecks = append(response.FailedChecks, check)
			if check.Message == "" {
				check.Message = "Expected project to build. Check the details."
			}
			response.Errors = append(response.Errors, check.Message)

			// Build failed. We can't do any other checks.
			response.Success = false
			util.Ok(w, response)
			h.l.Info("check:Builds", "ok", false, "output", output, "error", err)
			return
		}
	}

	// Do OutputContains and SequenceOutputContains checks
	for _, check := range req.Checks {
		if check.Type == "OutputContains" || check.Type == "SequenceOutputContains" {
			if !built {
				h.l.Error(check.Type+" check without Builds check", "checks", req.Checks)
				util.BadRequest(w, check.Type+" check without Builds check")
				return
			}

			var output string
			var err error

			if check.Type == "SequenceOutputContains" {
				output, err = util.ExecuteCmds(check.Commands, dirPath)
			} else {
				cmd := []string{"dotnet", "run"}
				cmd = append(cmd, check.Args...)
				cmd = append(cmd, "--no-build")
				output, err = util.ExecuteCmds([][]string{cmd}, dirPath)
			}

			h.l.Info("check:"+check.Type, "ok", err == nil, "error", err, "output", output)
			if err != nil {
				response.FailedChecks = append(response.FailedChecks, check)
				response.Errors = append(response.Errors, runErrorMsg(check.Args))
				response.Success = false
				util.Ok(w, response)
				return
			}

			matched, err := regexp.MatchString(check.Value, output)
			if err != nil {
				h.l.Error("check:"+check.Type+" regex", "error", err, "output", output, "value", check.Value, "commands", check.Commands)
				util.BadRequest(w, "failed to run "+check.Type+" check")
				return
			}

			if check.Invert {
				matched = !matched
			}

			h.l.Info("check:"+check.Type, "ok", matched, "value", check.Value, "output", output)

			if !matched {
				response.FailedChecks = append(response.FailedChecks, check)
				if check.Message == "" {
					check.Message = "Expected output to contain: " + check.Value
					if len(check.Args) > 0 {
						check.Message = check.Message + " for input: " + strings.Join(check.Args, " ")
					}
				}
				response.Errors = append(response.Errors, check.Message)
			}
		}
	}

	response.Success = len(response.Errors) == 0

	h.l.Info("request:completed", "ok", response.Success, "errors", len(response.Errors), "user", req.User, "courseId", req.CourseID)

	util.Ok(w, response)
}

func runErrorMsg(args []string) string {
	if len(args) == 0 {
		return "Failed to run. Use 'dotnet run' to see what's wrong."
	}

	// We need to quote the args if they contain spaces
	argStr := ""
	for _, arg := range args {
		if strings.Contains(arg, " ") {
			argStr = argStr + fmt.Sprintf("\"%s\"", arg)
		} else {
			argStr = argStr + arg
		}
	}

	return fmt.Sprintf("Failed to run with args: %v. Use 'dotnet run %s' to see what's wrong.", args, argStr)
}
