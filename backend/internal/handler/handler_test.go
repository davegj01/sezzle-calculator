package handler

import (
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/davegj01/sezzle-calculator/internal/calculator"
)

// send runs a request through the API without opening a network connection.
func send(method, path, contentType, body string) *httptest.ResponseRecorder {
	req := httptest.NewRequest(method, path, strings.NewReader(body))
	if contentType != "" {
		req.Header.Set("Content-Type", contentType)
	}
	rec := httptest.NewRecorder()
	New().ServeHTTP(rec, req)
	return rec
}

func postJSON(body string) *httptest.ResponseRecorder {
	return send(http.MethodPost, calculatePath, "application/json", body)
}

func assertError(t *testing.T, rec *httptest.ResponseRecorder, wantStatus int, wantCode string) {
	t.Helper()
	if rec.Code != wantStatus {
		t.Errorf("status = %d, want %d", rec.Code, wantStatus)
	}
	if got := rec.Header().Get("Content-Type"); got != "application/json" {
		t.Errorf("Content-Type = %q, want application/json", got)
	}

	var body struct {
		Error struct{ Code, Message string }
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatalf("response %q is not valid JSON: %v", rec.Body, err)
	}
	if body.Error.Code != wantCode {
		t.Errorf("error code = %q, want %q", body.Error.Code, wantCode)
	}
	if body.Error.Message == "" {
		t.Error("error message is empty")
	}
}

func TestCalculateSuccess(t *testing.T) {
	tests := []struct {
		name string
		body string
		want string
	}{
		{"add", `{"operation":"add","operands":[10,20]}`, `{"result":30}`},
		{"subtract", `{"operation":"subtract","operands":[10,4]}`, `{"result":6}`},
		{"multiply", `{"operation":"multiply","operands":[6,7]}`, `{"result":42}`},
		{"divide", `{"operation":"divide","operands":[10,4]}`, `{"result":2.5}`},
		{"power", `{"operation":"power","operands":[2,10]}`, `{"result":1024}`},
		{"sqrt", `{"operation":"sqrt","operands":[144]}`, `{"result":12}`},
		{"percentage", `{"operation":"percentage","operands":[15,200]}`, `{"result":30}`},
		{"zero result is included", `{"operation":"add","operands":[0,0]}`, `{"result":0}`},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			rec := postJSON(tt.body)
			if rec.Code != http.StatusOK {
				t.Fatalf("status = %d, want 200; body: %s", rec.Code, rec.Body)
			}
			if got := rec.Header().Get("Content-Type"); got != "application/json" {
				t.Errorf("Content-Type = %q, want application/json", got)
			}
			if got := strings.TrimSpace(rec.Body.String()); got != tt.want {
				t.Errorf("body = %s, want %s", got, tt.want)
			}
		})
	}
}

func TestCalculateErrors(t *testing.T) {
	tests := []struct {
		name       string
		body       string
		wantStatus int
		wantCode   string
	}{
		{"empty body", ``, 400, "INVALID_JSON"},
		{"malformed JSON", `{"operation":`, 400, "INVALID_JSON"},
		{"data after the object", `{"operation":"add","operands":[1,2]} {}`, 400, "INVALID_JSON"},
		{"NaN literal", `{"operation":"add","operands":[NaN,2]}`, 400, "INVALID_JSON"},

		{"not an object", `[1,2]`, 400, "INVALID_REQUEST"},
		{"null body", `null`, 400, "INVALID_REQUEST"},
		{"unknown field", `{"operation":"add","operands":[1,2],"extra":1}`, 400, "INVALID_REQUEST"},
		{"missing operation", `{"operands":[1,2]}`, 400, "INVALID_REQUEST"},
		{"operation of wrong type", `{"operation":1,"operands":[1,2]}`, 400, "INVALID_REQUEST"},
		{"missing operands", `{"operation":"add"}`, 400, "INVALID_REQUEST"},
		{"null operands", `{"operation":"add","operands":null}`, 400, "INVALID_REQUEST"},
		{"null operand", `{"operation":"add","operands":[null,5]}`, 400, "INVALID_REQUEST"},
		{"string operand", `{"operation":"add","operands":["1",2]}`, 400, "INVALID_REQUEST"},
		{"operand beyond float64", `{"operation":"add","operands":[1e999,2]}`, 400, "INVALID_REQUEST"},

		{"unsupported operation", `{"operation":"modulo","operands":[1,2]}`, 400, "UNSUPPORTED_OPERATION"},
		{"no operands", `{"operation":"add","operands":[]}`, 400, "INVALID_OPERAND_COUNT"},
		{"too many operands", `{"operation":"sqrt","operands":[4,9]}`, 400, "INVALID_OPERAND_COUNT"},

		{"division by zero", `{"operation":"divide","operands":[10,0]}`, 422, "DIVISION_BY_ZERO"},
		{"negative square root", `{"operation":"sqrt","operands":[-4]}`, 422, "NEGATIVE_SQUARE_ROOT"},
		{"undefined result", `{"operation":"power","operands":[-8,0.5]}`, 422, "UNDEFINED_RESULT"},
		{"overflow", `{"operation":"power","operands":[10,1000]}`, 422, "RESULT_OVERFLOW"},

		{"body too large", `{"operation":"` + strings.Repeat("a", maxBodyBytes) + `"}`, 413, "REQUEST_TOO_LARGE"},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			assertError(t, postJSON(tt.body), tt.wantStatus, tt.wantCode)
		})
	}
}

func TestContentType(t *testing.T) {
	const body = `{"operation":"add","operands":[1,2]}`

	t.Run("accepts a charset parameter", func(t *testing.T) {
		rec := send(http.MethodPost, calculatePath, "application/json; charset=utf-8", body)
		if rec.Code != http.StatusOK {
			t.Errorf("status = %d, want 200", rec.Code)
		}
	})

	for _, contentType := range []string{"", "text/plain", "application/x-www-form-urlencoded", ";"} {
		t.Run("rejects "+contentType, func(t *testing.T) {
			rec := send(http.MethodPost, calculatePath, contentType, body)
			assertError(t, rec, http.StatusUnsupportedMediaType, "UNSUPPORTED_MEDIA_TYPE")
		})
	}
}

func TestMethodNotAllowed(t *testing.T) {
	for _, method := range []string{http.MethodGet, http.MethodPut, http.MethodPatch, http.MethodDelete} {
		t.Run(method, func(t *testing.T) {
			rec := send(method, calculatePath, "", "")
			assertError(t, rec, http.StatusMethodNotAllowed, "METHOD_NOT_ALLOWED")
			if got := rec.Header().Get("Allow"); got != http.MethodPost {
				t.Errorf("Allow = %q, want POST", got)
			}
		})
	}
}

func TestNotFound(t *testing.T) {
	assertError(t, send(http.MethodGet, "/unknown", "", ""), http.StatusNotFound, "NOT_FOUND")
}

// These errors cannot be triggered by a JSON request, so the mapping is tested
// directly.
func TestCalculationErrorFallbacks(t *testing.T) {
	if got := calculationError(calculator.ErrNonFiniteOperand); got.status != 400 || got.Code != "INVALID_OPERAND" {
		t.Errorf("non-finite operand mapped to %d %s", got.status, got.Code)
	}

	got := calculationError(errors.New("secret detail"))
	if got.status != 500 || got.Code != "INTERNAL_ERROR" {
		t.Errorf("unknown error mapped to %d %s", got.status, got.Code)
	}
	if strings.Contains(got.Message, "secret detail") {
		t.Error("internal error detail exposed to the client")
	}
}
