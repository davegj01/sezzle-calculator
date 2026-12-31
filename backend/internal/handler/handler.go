// Package handler exposes the calculator over HTTP. It validates requests,
// delegates the calculation and serializes the response as JSON.
package handler

import (
	"bytes"
	"encoding/json"
	"errors"
	"io"
	"log"
	"mime"
	"net/http"

	"github.com/davegj01/sezzle-calculator/internal/calculator"
)

const (
	calculatePath = "/api/v1/calculate"

	// maxBodyBytes is far more than a valid request needs.
	maxBodyBytes = 4 << 10 // 4 KiB
)

type calculateRequest struct {
	Operation calculator.Operation `json:"operation"`
	// Operands are pointers to tell null apart from 0: decoding null into a
	// float64 leaves it at 0 without reporting an error.
	Operands []*float64 `json:"operands"`
}

type calculateResponse struct {
	Result float64 `json:"result"`
}

// New returns the handler that serves every route of the API.
func New() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("POST "+calculatePath, calculate)
	// These less specific patterns replace the plain-text 405 and 404
	// responses of ServeMux with JSON ones.
	mux.HandleFunc(calculatePath, methodNotAllowed)
	mux.HandleFunc("/", notFound)
	return mux
}

func calculate(w http.ResponseWriter, r *http.Request) {
	op, operands, apiErr := decodeRequest(w, r)
	if apiErr != nil {
		writeError(w, apiErr)
		return
	}

	result, err := calculator.Calculate(op, operands)
	if err != nil {
		writeError(w, calculationError(err))
		return
	}
	writeJSON(w, http.StatusOK, calculateResponse{Result: result})
}

func methodNotAllowed(w http.ResponseWriter, _ *http.Request) {
	w.Header().Set("Allow", http.MethodPost)
	writeError(w, errMethodNotAllowed)
}

func notFound(w http.ResponseWriter, _ *http.Request) {
	writeError(w, errNotFound)
}

// decodeRequest reads the operation and operands from r. It checks the shape of
// the request; the calculator is responsible for the rules of each operation.
func decodeRequest(w http.ResponseWriter, r *http.Request) (calculator.Operation, []float64, *apiError) {
	mediaType, _, err := mime.ParseMediaType(r.Header.Get("Content-Type"))
	if err != nil || mediaType != "application/json" {
		return "", nil, errUnsupportedMediaType
	}

	body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxBodyBytes))
	if err != nil {
		var tooLarge *http.MaxBytesError
		if errors.As(err, &tooLarge) {
			return "", nil, errBodyTooLarge
		}
		return "", nil, errUnreadableBody
	}

	// Checking the syntax first separates malformed JSON from valid JSON that
	// has the wrong shape. It also rejects data after the first JSON value,
	// which Decoder would ignore.
	if !json.Valid(body) {
		return "", nil, errInvalidJSON
	}

	var req calculateRequest
	decoder := json.NewDecoder(bytes.NewReader(body))
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(&req); err != nil {
		return "", nil, errInvalidShape
	}

	if req.Operation == "" {
		return "", nil, errMissingOperation
	}
	if req.Operands == nil {
		return "", nil, errMissingOperands
	}
	operands := make([]float64, len(req.Operands))
	for i, operand := range req.Operands {
		if operand == nil {
			return "", nil, errNullOperand
		}
		operands[i] = *operand
	}
	return req.Operation, operands, nil
}

func writeError(w http.ResponseWriter, apiErr *apiError) {
	writeJSON(w, apiErr.status, errorResponse{Error: *apiErr})
}

func writeJSON(w http.ResponseWriter, status int, body any) {
	// Headers must be set before WriteHeader, which sends them.
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(body); err != nil {
		// The status has already been sent, so all that is left is to log.
		log.Printf("writing response: %v", err)
	}
}
