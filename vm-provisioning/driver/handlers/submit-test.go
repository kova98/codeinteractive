package handlers

import (
	"encoding/json"
	"encoding/xml"
	"github.com/kova98/codeinteractive/driver/models"
	"github.com/kova98/codeinteractive/driver/util"
	"log"
	"net/http"
	"os"
	"path"
	"regexp"
	"strings"
)

type Check struct {
	Type    string `json:"type"`
	Value   string `json:"value,omitempty"`
	Message string `json:"message,omitempty"`
	File    string `json:"file,omitempty"`
}

type SubmitTestRequest struct {
	User        string  `json:"user"`
	CourseID    string  `json:"courseId"`
	TestProject string  `json:"testProject"`
	Checks      []Check `json:"checks"`
}

type FailedTest struct {
	Name       string `json:"name"`
	Message    string `json:"message"`
	StackTrace string `json:"stackTrace"`
}

type SubmitTestResponse struct {
	Success      bool         `json:"success"`
	Errors       []string     `json:"errors,omitempty"`
	FailedChecks []Check      `json:"failedChecks,omitempty"`
	FailedTests  []FailedTest `json:"failedTests,omitempty"`
}

func SubmitTestHandler(w http.ResponseWriter, r *http.Request) {
	var req SubmitTestRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		util.BadRequest(w, "Invalid request body")
		return
	}

	dirPath := util.GetCoursePath(req.User, req.CourseID)
	response := SubmitTestResponse{}

	// Do FileContains checks before running any tests
	for _, check := range req.Checks {
		if check.Type == "FileContains" {
			data, err := os.ReadFile(path.Join(dirPath, check.File))
			if err != nil {
				log.Println("Error reading file:", err)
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
		log.Println(err, output)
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
		log.Println("Failed to read file: " + err.Error())
		util.InternalServerError(w)
		return
	}
	var testRun models.TestRun
	err = xml.Unmarshal(data, &testRun)
	if err != nil {
		log.Println("Failed to unmarshal XML: " + err.Error())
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
			response.FailedTests = append(response.FailedTests, FailedTest{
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
