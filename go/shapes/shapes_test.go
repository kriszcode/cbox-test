package shapes

import (
	"math"
	"testing"
)

func TestArea(t *testing.T) {
	tests := []struct {
		shape Shape
		want  float64
	}{
		{Circle{Radius: 1}, math.Pi},
		{Circle{Radius: 1.5}, 2.25 * math.Pi},
		{Rectangle{Width: 2, Height: 3}, 6},
		{Rectangle{Width: 0, Height: 5}, 0},
	}

	for _, tt := range tests {
		if got := tt.shape.Area(); math.Abs(got-tt.want) > 1e-9 {
			t.Errorf("%s %+v: Area() = %v, want %v", tt.shape.Name(), tt.shape, got, tt.want)
		}
	}
}

func TestName(t *testing.T) {
	if got := (Circle{}).Name(); got != "kör" {
		t.Errorf("Circle.Name() = %q", got)
	}
	if got := (Rectangle{}).Name(); got != "téglalap" {
		t.Errorf("Rectangle.Name() = %q", got)
	}
}
