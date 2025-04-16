package models

type RunCommandRequest struct {
	User     string   `json:"user"`
	CourseID string   `json:"courseId"`
	Command  []string `json:"command"`
}

type ChangeStepRequest struct {
	User       string `json:"user"`
	CourseID   string `json:"courseId"`
	CourseStep string `json:"courseStep"`
	OpenFile   string `json:"openFile"`
}

type InitUserRequest struct {
	User   string `json:"user"`
	Course string `json:"course"`
}
