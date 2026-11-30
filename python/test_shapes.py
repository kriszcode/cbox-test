import math
import unittest

from main import total_area
from shapes import Circle, Rectangle


class ShapeTest(unittest.TestCase):
    def test_circle_area(self) -> None:
        self.assertAlmostEqual(Circle(1.5).area(), 2.25 * math.pi)

    def test_rectangle_area(self) -> None:
        self.assertEqual(Rectangle(2, 3).area(), 6)

    def test_names(self) -> None:
        self.assertEqual(Circle(1).name(), "kör")
        self.assertEqual(Rectangle(1, 1).name(), "téglalap")

    def test_total_area(self) -> None:
        self.assertAlmostEqual(total_area([Circle(1), Rectangle(2, 3)]), math.pi + 6)
        self.assertEqual(total_area([]), 0)


if __name__ == "__main__":
    unittest.main()
