package handler

import (
	"errors"
	"log"
	"net/http"

	"github.com/davegj01/sezzle-calculator/internal/calculator"
)

// apiError is an error as reported to API clients. The status is unexported, so
// it is not part of the JSON body.
type apiError struct {
	status  int
	Code    string `json:"code"`
	Message string `json:"message"`
}

type errorResponse struct {
	Error apiError `json:"error"`
}

// Errors in the HTTP request itself, before any calculation.
var (
	errNotFound             = &apiError{http.StatusNotFound, "NOT_FOUND", "The requested resource does not exist."}
	errMethodNotAllowed     = &apiError{http.StatusMethodNotAllowed, "METHOD_NOT_ALLOWED", "Only the POST method is allowed."}
	errUnsupportedMediaType = &apiError{http.StatusUnsupportedMediaType, "UNSUPPORTED_MEDIA_TYPE", "Content-Type must be application/json."}
	errBodyTooLarge         = &apiError{http.StatusRequestEntityTooLarge, "REQUEST_TOO_LARGE", "The request body is too large."}
	errUnreadableBody       = &apiError{http.StatusBadRequest, "INVALID_REQUEST", "The request body could not be read."}
	errInvalidJSON          = &apiError{http.StatusBadRequest, "INVALID_JSON", "The request body must be valid JSON."}
	errInvalidShape         = &apiError{http.StatusBadRequest, "INVALID_REQUEST", `The request must be an object containing only "operation" (a string) and "operands" (an array of 64-bit numbers).`}
	errMissingOperation     = &apiError{http.StatusBadRequest, "INVALID_REQUEST", `The "operation" field is required.`}
	errMissingOperands      = &apiError{http.StatusBadRequest, "INVALID_REQUEST", `The "operands" field is required.`}
	errNullOperand          = &apiError{http.StatusBadRequest, "INVALID_REQUEST", "Operands must be numbers, not null."}
)

// calculationError translates an error from the calculator. Requests that break
// the API contract are 400; well-formed requests without a valid mathematical
// result are 422.
func calculationError(err error) *apiError {
	switch {
	case errors.Is(err, calculator.ErrUnsupportedOperation):
		return &apiError{http.StatusBadRequest, "UNSUPPORTED_OPERATION", "The operation is not supported."}
	case errors.Is(err, calculator.ErrOperandCount):
		return &apiError{http.StatusBadRequest, "INVALID_OPERAND_COUNT", "The number of operands is incorrect for this operation."}
	case errors.Is(err, calculator.ErrNonFiniteOperand):
		return &apiError{http.StatusBadRequest, "INVALID_OPERAND", "Operands must be finite numbers."}
	case errors.Is(err, calculator.ErrDivisionByZero):
		return &apiError{http.StatusUnprocessableEntity, "DIVISION_BY_ZERO", "Division by zero is not allowed."}
	case errors.Is(err, calculator.ErrNegativeSquareRoot):
		return &apiError{http.StatusUnprocessableEntity, "NEGATIVE_SQUARE_ROOT", "The square root of a negative number is not allowed."}
	case errors.Is(err, calculator.ErrUndefinedResult):
		return &apiError{http.StatusUnprocessableEntity, "UNDEFINED_RESULT", "The result is undefined for real numbers."}
	case errors.Is(err, calculator.ErrOverflow):
		return &apiError{http.StatusUnprocessableEntity, "RESULT_OVERFLOW", "The result is too large to represent."}
	default:
		// Log the cause, but do not expose internal details to clients.
		log.Printf("unexpected calculator error: %v", err)
		return &apiError{http.StatusInternalServerError, "INTERNAL_ERROR", "An unexpected error occurred."}
	}
}
