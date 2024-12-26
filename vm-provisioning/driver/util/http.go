package util

import (
	"encoding/json"
	"net/http"
)

type ErrorResponse struct {
	Error string `json:"message"`
}

func InternalServerError(w http.ResponseWriter) {
	writeError(w, http.StatusInternalServerError, "An error occurred. Please try again. ")
}

func BadRequest(w http.ResponseWriter, message string) {
	writeError(w, http.StatusBadRequest, message)
}

func Ok(w http.ResponseWriter, responseBody interface{}) {
	h := w.Header()
	h.Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	_ = json.NewEncoder(w).Encode(responseBody)
}

func writeError(w http.ResponseWriter, code int, message string) {
	h := w.Header()
	h.Set("Content-Type", "application/json")
	w.WriteHeader(code)
	if message != "" {
		_ = json.NewEncoder(w).Encode(ErrorResponse{Error: message})
	}
}
