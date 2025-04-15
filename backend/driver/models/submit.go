package models

type Check struct {
	Type    string `json:"type"`
	Value   string `json:"value,omitempty"`
	Message string `json:"message,omitempty"`

	// Used in the FileContains check
	File string `json:"file,omitempty"`

	// Used in the OutputContains check
	Args []string `json:"args,omitempty"`

	// Used in the SequenceOutputContains check
	Commands [][]string `json:"commands,omitempty"`

	// Used in the OutputContains and FileContains checks
	Invert bool `json:"invert,omitempty"`
}

// Submit Run

type SubmitRunRequest struct {
	User     string  `json:"user"`
	CourseID string  `json:"courseId"`
	Checks   []Check `json:"checks"`
}

type SubmitRunResponse struct {
	Success      bool     `json:"success"`
	Errors       []string `json:"errors,omitempty"`
	FailedChecks []Check  `json:"failedChecks,omitempty"`
}

// Submit Test

type SubmitTestRequest struct {
	SubmitRunRequest
	TestProject string `json:"testProject"`
}

type SubmitTestResponse struct {
	SubmitRunResponse
	FailedTests []FailedTest `json:"failedTests,omitempty"`
}

type FailedTest struct {
	Name       string `json:"name"`
	Message    string `json:"message"`
	StackTrace string `json:"stackTrace"`
}
