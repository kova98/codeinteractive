package models

type RunCodeRequest struct {
	User       string   `json:"user"`
	CourseID   string   `json:"courseId"`
	CourseStep int      `json:"courseStep"`
	Changes    []Change `json:"changes"`
}

type Change struct {
	FileName string `json:"fileName"`
	Content  string `json:"content"`
}

type ChangeStepRequest struct {
	User       string `json:"user"`
	CourseID   string `json:"courseId"`
	CourseStep string `json:"courseStep"`
}
