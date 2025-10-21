package httpx

import (
	"net/http"

	"github.com/gin-contrib/requestid"
	"github.com/gin-gonic/gin"
)

type APIError struct {
	Code    string      `json:"code"`
	Message string      `json:"message"`
	Details interface{} `json:"details,omitempty"`
}

type APIResponse[T any] struct {
	RequestID string    `json:"requestId,omitempty"`
	Status    string    `json:"status"`
	Data      *T        `json:"data,omitempty"`
	Error     *APIError `json:"error,omitempty"`
}

func OK[T any](c *gin.Context, data T) {
	c.JSON(http.StatusOK, APIResponse[T]{
		RequestID: requestid.Get(c),
		Status:    "ok",
		Data:      &data,
	})
}

func Created[T any](c *gin.Context, data T) {
	c.JSON(http.StatusCreated, APIResponse[T]{
		RequestID: requestid.Get(c),
		Status:    "ok",
		Data:      &data,
	})
}

func Error(c *gin.Context, status int, code, message string, details interface{}) {
	c.AbortWithStatusJSON(status, APIResponse[struct{}]{
		RequestID: requestid.Get(c),
		Status:    "error",
		Error: &APIError{
			Code:    code,
			Message: message,
			Details: details,
		},
	})
}
