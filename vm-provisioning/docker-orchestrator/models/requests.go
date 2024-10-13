package models

type RunCodeRequest struct {
	User       string `json:"user"`
	CourseID   string `json:"courseId"`
	CourseStep int    `json:"courseStep"`
	Changes    []struct {
		FileName string `json:"fileName"`
		Content  string `json:"content"`
	} `json:"changes"`
}
