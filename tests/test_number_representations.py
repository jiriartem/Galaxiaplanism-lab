import importlib.util
import json
from pathlib import Path
from fractions import Fraction
import unittest

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('number_representations', ROOT/'research/number-representations.py')
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)


class NumberRepresentationTests(unittest.TestCase):
    def test_denominator_classification(self):
        for d, expected in [(1,0),(2,1),(4,2),(5,1),(40,3),(3,None),(7,None),(6,None)]:
            self.assertEqual(m.finite_decimal_places(d), expected)
        self.assertEqual(m.reduce_pair(3,6),(1,2))
        self.assertEqual(m.reduce_pair(1,-5),(-1,5))

    def test_hybrid_exact_in_both_orders(self):
        terms = [(1,2),(1,3),(1,8),(2,3),(-1,5),(1,7),(6,7),(3,40),(3,6)]*100
        expected = sum((Fraction(*t) for t in terms), Fraction(0))
        for order in [terms, sorted(terms), list(reversed(terms))]:
            self.assertEqual(m.mixed_sum(order),expected)
            self.assertEqual(m.grouped_rationals(order),expected)
        self.assertEqual(m.mixed_sum([(1,3),(2,3)]),Fraction(1))
        self.assertEqual(m.mixed_sum([]),Fraction(0))

    def test_interval_contains_exact_value(self):
        for terms in [[(1,3)]*3, [(1,7),(2,3),(-1,5)], [(10001,3),(-10000,3),(-1,3)]]:
            exact = sum((Fraction(*t) for t in terms), Fraction(0))
            for threshold in [exact-Fraction(1,100),exact,exact+Fraction(1,100)]:
                report=m.threshold_audit(iter(terms),threshold)
                self.assertLessEqual(Fraction(float(report["low"])),exact)
                self.assertGreaterEqual(Fraction(float(report["high"])),exact)
                self.assertEqual(report["sign"], (exact>threshold)-(exact<threshold))
                self.assertEqual(report["route"],"exact" if exact==threshold else "interval")

    def test_geometry_and_report(self):
        for n in (0,1,7,33):
            a=m.normalized_integer_rotation(n,True)
            self.assertEqual(a,m.normalized_integer_rotation(n,False))
            self.assertEqual(a[0]**2+a[1]**2,1)
        report=json.loads((ROOT/'research/data/number-representations.json').read_text())
        self.assertEqual(m.render_html(report)+'\n',(ROOT/'research/number-representations.html').read_text())


if __name__ == '__main__':
    unittest.main()
