package handlers

import (
	"encoding/json"
	"github.com/kova98/codeinteractive/driver/models"
	"github.com/kova98/codeinteractive/driver/util"
	"log"
	"net/http"
	"os"
	"path"
	"regexp"
)

func SubmitRunHandler(w http.ResponseWriter, r *http.Request) {
	var req models.SubmitTestRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		util.BadRequest(w, "Invalid request body")
		return
	}

	dirPath := util.GetCoursePath(req.User, req.CourseID)
	response := models.SubmitRunResponse{}

	// Do FileContains checks before running any tests
	for _, check := range req.Checks {
		if check.Type == "FileContains" {
			if check.File == "" {
				util.BadRequest(w, "Empty file name in FileContains check")
				return
			}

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

	// Do Builds check
	for _, check := range req.Checks {
		if check.Type == "Builds" {
			output, err := util.ExecuteCmds([][]string{{"dotnet", "build"}}, dirPath)
			log.Println(err, output)
			if err == nil { // build passed
				break
			}

			response.FailedChecks = append(response.FailedChecks, check)
			if check.Message == "" {
				check.Message = "Expected project to build. Check the details."
			}
			response.Errors = append(response.Errors, check.Message)

			break // A single builds check is enough
		}
	}

	output := ""
	// Do OutputContains checks
	for _, check := range req.Checks {
		if check.Type == "OutputContains" {
			// Run only once, even if there are multiple OutputContains checks
			if output == "" {
				o, err := util.ExecuteCmds([][]string{{"dotnet", "run"}}, dirPath)
				output = o
				log.Println(err, output)
			}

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

	// Do RunOutputContains checks
	for _, check := range req.Checks {
		if check.Type == "RunOutputContains" {
			o, err := util.ExecuteCmds([][]string{{"dotnet", "run", check.Args}}, dirPath)
			log.Println(err, o)

			matched, _ := regexp.MatchString(check.Value, o)
			if !matched {
				response.FailedChecks = append(response.FailedChecks, check)
				if check.Message == "" {
					check.Message = "Expected output to contain: " + check.Value + " for input: " + check.Args
				}
				response.Errors = append(response.Errors, check.Message)
			}
		}
	}

	// We check for errors because tests failing doesn't necessarily mean the submission failed
	response.Success = len(response.Errors) == 0

	util.Ok(w, response)
}
