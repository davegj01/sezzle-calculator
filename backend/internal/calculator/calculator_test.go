package calculator_test

import (
	"errors"
	"math"
	"testing"

	"github.com/davegj01/sezzle-calculator/internal/calculator"
)

// almostEqual compares with a relative tolerance, because values such as 0.1
// have no exact binary representation.
func almostEqual(got, want float64) bool {
	const tolerance = 1e-12
	return got == want || math.Abs(got-want) <= tolerance*math.Max(math.Abs(got), math.Abs(want))
}

func TestCalculate(t *testing.T) {
	tests := []struct {
		name     string
		op       calculator.Operation
		operands []float64
		want     float64
	}{
		{"add integers", calculator.Add, []float64{10, 20}, 30},
		{"add negative", calculator.Add, []float64{-10, 4}, -6},
		{"add decimals", calculator.Add, []float64{0.1, 0.2}, 0.3},

		{"subtract", calculator.Subtract, []float64{10, 4}, 6},
		{"subtract to negative", calculator.Subtract, []float64{4, 10}, -6},

		{"multiply", calculator.Multiply, []float64{6, 7}, 42},
		{"multiply negatives", calculator.Multiply, []float64{-6, -7}, 42},
		{"multiply by zero", calculator.Multiply, []float64{6, 0}, 0},

		{"divide", calculator.Divide, []float64{10, 4}, 2.5},
		{"divide negative", calculator.Divide, []float64{-9, 3}, -3},
		{"divide zero by number", calculator.Divide, []float64{0, 5}, 0},

		{"power", calculator.Power, []float64{2, 10}, 1024},
		{"power negative exponent", calculator.Power, []float64{2, -2}, 0.25},
		{"power fractional exponent", calculator.Power, []float64{9, 0.5}, 3},
		{"power negative base", calculator.Power, []float64{-2, 3}, -8},
		{"power zero to the zero", calculator.Power, []float64{0, 0}, 1},

		{"sqrt perfect square", calculator.Sqrt, []float64{144}, 12},
		{"sqrt irrational", calculator.Sqrt, []float64{2}, math.Sqrt2},
		{"sqrt zero", calculator.Sqrt, []float64{0}, 0},

		{"percentage", calculator.Percentage, []float64{15, 200}, 30},
		{"percentage over 100", calculator.Percentage, []float64{150, 80}, 120},
		{"percentage negative", calculator.Percentage, []float64{-10, 50}, -5},
		{"percentage of zero", calculator.Percentage, []float64{10, 0}, 0},

		{"largest float is not overflow", calculator.Add, []float64{math.MaxFloat64, 0}, math.MaxFloat64},
		{"underflow rounds to zero", calculator.Multiply, []float64{math.SmallestNonzeroFloat64, 0.1}, 0},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := calculator.Calculate(tt.op, tt.operands)
			if err != nil {
				t.Fatalf("Calculate(%q, %v) unexpected error: %v", tt.op, tt.operands, err)
			}
			if !almostEqual(got, tt.want) {
				t.Errorf("Calculate(%q, %v) = %v, want %v", tt.op, tt.operands, got, tt.want)
			}
		})
	}
}

func TestCalculateErrors(t *testing.T) {
	negativeZero := math.Copysign(0, -1)

	tests := []struct {
		name     string
		op       calculator.Operation
		operands []float64
		wantErr  error
	}{
		{"unknown operation", "modulo", []float64{1, 2}, calculator.ErrUnsupportedOperation},
		{"empty operation", "", []float64{1, 2}, calculator.ErrUnsupportedOperation},
		{"operation is case sensitive", "ADD", []float64{1, 2}, calculator.ErrUnsupportedOperation},

		{"NaN operand", calculator.Add, []float64{math.NaN(), 1}, calculator.ErrNonFiniteOperand},
		{"infinite operand", calculator.Add, []float64{1, math.Inf(1)}, calculator.ErrNonFiniteOperand},
		{"negative infinite operand", calculator.Sqrt, []float64{math.Inf(-1)}, calculator.ErrNonFiniteOperand},

		{"divide by zero", calculator.Divide, []float64{10, 0}, calculator.ErrDivisionByZero},
		{"divide zero by zero", calculator.Divide, []float64{0, 0}, calculator.ErrDivisionByZero},
		{"divide by negative zero", calculator.Divide, []float64{10, negativeZero}, calculator.ErrDivisionByZero},

		{"sqrt of negative", calculator.Sqrt, []float64{-4}, calculator.ErrNegativeSquareRoot},

		{"power zero to negative", calculator.Power, []float64{0, -1}, calculator.ErrUndefinedResult},
		{"power negative to fraction", calculator.Power, []float64{-8, 0.5}, calculator.ErrUndefinedResult},

		{"add overflow", calculator.Add, []float64{math.MaxFloat64, math.MaxFloat64}, calculator.ErrOverflow},
		{"subtract overflow", calculator.Subtract, []float64{-math.MaxFloat64, math.MaxFloat64}, calculator.ErrOverflow},
		{"multiply overflow", calculator.Multiply, []float64{math.MaxFloat64, 2}, calculator.ErrOverflow},
		{"divide overflow", calculator.Divide, []float64{math.MaxFloat64, 0.5}, calculator.ErrOverflow},
		{"power overflow", calculator.Power, []float64{10, 1000}, calculator.ErrOverflow},
		{"percentage overflow", calculator.Percentage, []float64{200, math.MaxFloat64}, calculator.ErrOverflow},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := calculator.Calculate(tt.op, tt.operands)
			if !errors.Is(err, tt.wantErr) {
				t.Fatalf("Calculate(%q, %v) error = %v, want %v", tt.op, tt.operands, err, tt.wantErr)
			}
			if got != 0 {
				t.Errorf("Calculate(%q, %v) = %v on error, want 0", tt.op, tt.operands, got)
			}
		})
	}
}

func TestCalculateOperandCount(t *testing.T) {
	arities := map[calculator.Operation]int{
		calculator.Add:        2,
		calculator.Subtract:   2,
		calculator.Multiply:   2,
		calculator.Divide:     2,
		calculator.Power:      2,
		calculator.Sqrt:       1,
		calculator.Percentage: 2,
	}

	for op, arity := range arities {
		t.Run(string(op), func(t *testing.T) {
			for count := range 4 {
				operands := make([]float64, count)
				for i := range operands {
					operands[i] = 1
				}

				_, err := calculator.Calculate(op, operands)
				if gotErr, wantErr := errors.Is(err, calculator.ErrOperandCount), count != arity; gotErr != wantErr {
					t.Errorf("with %d operands: error = %v, want operand count error: %t", count, err, wantErr)
				}
			}
		})
	}
}

func TestCalculateNormalizesNegativeZero(t *testing.T) {
	got, err := calculator.Calculate(calculator.Multiply, []float64{0, -5})
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	// -0 == 0 is true, so the sign bit has to be checked explicitly.
	if got != 0 || math.Signbit(got) {
		t.Errorf("Calculate(multiply, [0 -5]) = %v, want positive zero", got)
	}
}
