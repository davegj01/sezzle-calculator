// Package calculator implements the arithmetic operations of the application.
// It knows nothing about HTTP or JSON, so any transport can use it.
package calculator

import (
	"errors"
	"fmt"
	"math"
)

// Operation identifies a supported calculation.
type Operation string

// Supported operations.
const (
	Add        Operation = "add"
	Subtract   Operation = "subtract"
	Multiply   Operation = "multiply"
	Divide     Operation = "divide"
	Power      Operation = "power"
	Sqrt       Operation = "sqrt"
	Percentage Operation = "percentage"
)

// Errors returned by Calculate. They may be wrapped with additional context,
// so compare them with errors.Is rather than ==.
var (
	ErrUnsupportedOperation = errors.New("unsupported operation")
	ErrOperandCount         = errors.New("incorrect number of operands")
	ErrNonFiniteOperand     = errors.New("operands must be finite numbers")
	ErrDivisionByZero       = errors.New("division by zero")
	ErrNegativeSquareRoot   = errors.New("square root of a negative number")
	ErrUndefinedResult      = errors.New("result is undefined for real numbers")
	ErrOverflow             = errors.New("result is too large to represent")
)

// definition describes how to evaluate an operation. Calculate guarantees that
// apply receives exactly arity operands, all of them finite.
type definition struct {
	arity int
	apply func(operands []float64) (float64, error)
}

// definition returns the definition of op, and false if op is not supported.
func (op Operation) definition() (definition, bool) {
	switch op {
	case Add:
		return definition{arity: 2, apply: add}, true
	case Subtract:
		return definition{arity: 2, apply: subtract}, true
	case Multiply:
		return definition{arity: 2, apply: multiply}, true
	case Divide:
		return definition{arity: 2, apply: divide}, true
	case Power:
		return definition{arity: 2, apply: power}, true
	case Sqrt:
		return definition{arity: 1, apply: sqrt}, true
	case Percentage:
		return definition{arity: 2, apply: percentage}, true
	default:
		return definition{}, false
	}
}

// Calculate applies op to operands, in order. When the error is nil, the result
// is always a finite number; otherwise the result is 0 and must be ignored.
func Calculate(op Operation, operands []float64) (float64, error) {
	def, ok := op.definition()
	if !ok {
		return 0, fmt.Errorf("%w: %q", ErrUnsupportedOperation, op)
	}
	if len(operands) != def.arity {
		return 0, fmt.Errorf("%w: %s expects %d, got %d", ErrOperandCount, op, def.arity, len(operands))
	}
	for _, x := range operands {
		if math.IsNaN(x) || math.IsInf(x, 0) {
			return 0, ErrNonFiniteOperand
		}
	}

	result, err := def.apply(operands)
	if err != nil {
		return 0, err
	}
	return checkResult(result)
}

// checkResult rejects non-finite results and turns negative zero into zero.
func checkResult(result float64) (float64, error) {
	switch {
	case math.IsNaN(result):
		return 0, ErrUndefinedResult
	case math.IsInf(result, 0):
		return 0, ErrOverflow
	case result == 0:
		// Also matches IEEE 754 negative zero (e.g. 0 * -5), which would
		// otherwise be displayed as "-0".
		return 0, nil
	default:
		return result, nil
	}
}

func add(x []float64) (float64, error) { return x[0] + x[1], nil }

func subtract(x []float64) (float64, error) { return x[0] - x[1], nil }

func multiply(x []float64) (float64, error) { return x[0] * x[1], nil }

func divide(x []float64) (float64, error) {
	if x[1] == 0 {
		return 0, ErrDivisionByZero
	}
	return x[0] / x[1], nil
}

// power raises x[0] to x[1]. Following math.Pow, 0 to the power of 0 is 1.
func power(x []float64) (float64, error) {
	base, exponent := x[0], x[1]
	if base == 0 && exponent < 0 {
		// Equivalent to 1/0. math.Pow returns infinity here, which would
		// be misreported as an overflow.
		return 0, ErrUndefinedResult
	}
	return math.Pow(base, exponent), nil
}

func sqrt(x []float64) (float64, error) {
	if x[0] < 0 {
		return 0, ErrNegativeSquareRoot
	}
	return math.Sqrt(x[0]), nil
}

// percentage returns x[0] percent of x[1].
func percentage(x []float64) (float64, error) { return (x[0] / 100) * x[1], nil }
