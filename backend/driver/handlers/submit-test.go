package handlers

import (
	"encoding/json"
	"encoding/xml"
	"github.com/kova98/codeinteractive/driver/models"
	"github.com/kova98/codeinteractive/driver/util"
	"log/slog"
	"net/http"
	"os"
	"path"
	"regexp"
	"strings"
)

type SubmitTestHandler struct {
	l *slog.Logger
}

func NewSubmitTestHandler(l *slog.Logger) *SubmitTestHandler {
	return &SubmitTestHandler{l: l}
}

func (h *SubmitTestHandler) Handle(w http.ResponseWriter, r *http.Request) {
	var req models.SubmitTestRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		util.BadRequest(w, "Invalid request body")
		return
	}

	dirPath := util.GetCoursePath(req.User, req.CourseID)
	response := models.SubmitTestResponse{}

	// Do FileContains checks before running any tests
	for _, check := range req.Checks {
		if check.Type == "FileContains" {
			data, err := os.ReadFile(path.Join(dirPath, check.File))
			if err != nil {
				h.l.Error("SubmitTest: error reading file", "error", err)
				util.BadRequest(w, "Failed to read file: "+err.Error())
				return
			}

			matched, _ := regexp.MatchString(check.Value, string(data))
			if !matched {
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

	output, err := util.ExecuteCmds([][]string{{"dotnet", "test", req.TestProject, "-l", "\"trx;logfilename=/tmp/test-results.trx\""}}, dirPath)
	if err != nil && !strings.Contains(output, "Starting test execution") {
		// Return error if the tests never ran
		h.l.Error("SubmitTest: tests never ran", "error", err, "output", output)
		util.InternalServerError(w)
		return
	}

	// Do OutputContains checks
	for _, check := range req.Checks {
		if check.Type == "OutputContains" {
			matched, _ := regexp.MatchString(check.Value, output)
			if !matched {
				response.FailedChecks = append(response.FailedChecks, check)
				if check.Message == "" {
					check.Message = "Expected output to contain: " + check.Value
				}
				response.Errors = append(response.Errors, check.Message)
			}
		}
	}

	// Parse the test results
	data, err := os.ReadFile("/tmp/test-results.trx")
	if err != nil {
		h.l.Error("SubmitTest: failed to read file", "error", err.Error())
		util.InternalServerError(w)
		return
	}
	var testRun models.TestRun
	err = xml.Unmarshal(data, &testRun)
	if err != nil {
		h.l.Error("SubmitTest: Failed to unmarshal XML", "error", err.Error())
		util.InternalServerError(w)
		return
	}

	// Check if no tests are found
	if testRun.ResultSummary.Counters.Total == "0" {
		response.Errors = append(response.Errors, "No tests found. Did you forget to add them?")
		util.Ok(w, response)
		return
	}

	// Check if any tests failed
	for _, result := range testRun.Results.UnitTestResult {
		if result.Outcome != "Passed" {
			response.FailedTests = append(response.FailedTests, models.FailedTest{
				Name:       result.TestName,
				Message:    result.Output.ErrorInfo.Message,
				StackTrace: result.Output.ErrorInfo.StackTrace,
			})
		}
	}

	// Do TestPasses check
	for _, check := range req.Checks {
		if check.Type == "TestPasses" && len(response.FailedTests) > 0 {
			response.FailedChecks = append(response.FailedChecks, check)
			if check.Message == "" {
				check.Message = "Expected tests to pass. Check the details."
			}
			response.Errors = append(response.Errors, check.Message)
		}
	}

	// We check for errors because tests failing doesn't necessarily mean the submission failed
	response.Success = len(response.Errors) == 0

	util.Ok(w, response)
}
