#!/usr/bin/env python3
"""Comparación reproducible de aritmética en CPython, sin dependencias externas.

Ejecución: python research/number-representations.py > research/data/number-representations.json
Mide operaciones (sin convertir entradas ni formatear resultados) y compara con
la respuesta racional exacta. Cada método recibe el mismo operando matemático.
"""
import argparse
import html
import json
import math
import platform
import statistics
import time
from decimal import Decimal, ROUND_HALF_EVEN, localcontext
from fractions import Fraction


def repeat_add(initial, operand, n):
    value = initial
    for _ in range(n):
        value += operand
    return value


def repeat_mul(initial, operand, n):
    value = initial
    for _ in range(n):
        value *= operand
    return value


def decimal_run(operation, initial, operand, n, precision):
    with localcontext() as ctx:
        ctx.prec = precision
        ctx.rounding = ROUND_HALF_EVEN
        return operation(initial, operand, n)


def shared_denominator(n, numerator, denominator):
    """Caso especial: sumar fracciones con denominador común, sin reducción intermedia."""
    total = repeat_add(0, numerator, n)
    return Fraction(total, denominator)


def decimal_string(fraction, significant=18):
    with localcontext() as ctx:
        ctx.prec = significant
        ctx.rounding = ROUND_HALF_EVEN
        return str(Decimal(fraction.numerator) / Decimal(fraction.denominator))


def benchmark(name, operator, numerator, denominator, n, repeats):
    x = Fraction(numerator, denominator)
    initial = 0 if operator == "sum" else 1
    operation = repeat_add if operator == "sum" else repeat_mul
    expected = n * x if operator == "sum" else x**n
    methods = {
        "float64": lambda: operation(float(initial), float_operand, n),
        "decimal16": lambda: decimal_run(operation, decimal_initial, operands[16], n, 16),
        "decimal34": lambda: decimal_run(operation, decimal_initial, operands[34], n, 34),
        "fraction": lambda: operation(fraction_initial, x, n),
    }
    # Conversión de entradas antes de medir. Decimal(1)/Decimal(3) se redondea una vez.
    float_operand = float(x)
    decimal_initial = Decimal(initial)
    fraction_initial = Fraction(initial)
    operands = {}
    for precision in (16, 34):
        with localcontext() as ctx:
            ctx.prec = precision
            ctx.rounding = ROUND_HALF_EVEN
            operands[precision] = Decimal(numerator) / Decimal(denominator)
    if operator == "sum":
        methods["shared_denominator"] = lambda: shared_denominator(n, numerator, denominator)
    names = list(methods)
    times = {key: [] for key in names}
    values = {key: fn() for key, fn in methods.items()}  # calentamiento, excluido del tiempo
    for i in range(repeats):
        order = names[i % len(names):] + names[:i % len(names)]
        for key in order:
            start = time.perf_counter_ns()
            value = methods[key]()
            elapsed = time.perf_counter_ns() - start
            times[key].append(elapsed / 1e6)
            assert value == values[key], (name, key)
    rows = []
    for key in names:
        exact_actual = Fraction(values[key])
        error = exact_actual - expected
        rows.append({
            "method": key,
            "median_ms": round(statistics.median(times[key]), 6),
            "min_ms": round(min(times[key]), 6),
            "max_ms": round(max(times[key]), 6),
            "value": decimal_string(exact_actual),
            "signed_error": decimal_string(error, 10),
            "absolute_error": decimal_string(abs(error), 10),
            "exact": error == 0,
            "denominator_bits": exact_actual.denominator.bit_length() if key in ("fraction", "shared_denominator") else None,
        })
    return {
        "name": name, "operator": operator, "operand": f"{numerator}/{denominator}",
        "iterations": n, "reference_display": decimal_string(expected), "results": rows
    }


def pair_mul(a, b):
    """Producto complejo sin convertir a ángulo ni usar pi."""
    return a[0]*b[0] - a[1]*b[1], a[0]*b[1] + a[1]*b[0]


def pair_iterate(base, n):
    value = (1, 0)
    for _ in range(n):
        value = pair_mul(value, base)
    return value


def pair_power(base, n):
    """El punto final por exponenciación binaria; no devuelve puntos intermedios."""
    if n < 0:
        raise ValueError("n debe ser no negativo")
    result = (1, 0)
    while n:
        if n & 1:
            result = pair_mul(result, base)
        n >>= 1
        if n:
            base = pair_mul(base, base)
    return result


def normalized_integer_rotation(n, fast):
    # (3+4i)/5 pertenece exactamente al círculo unidad (3²+4²=5²).
    x, y = (pair_power if fast else pair_iterate)((3, 4), n)
    denominator = 5**n
    return Fraction(x, denominator), Fraction(y, denominator)


def geometry_benchmark(n, repeats):
    target = normalized_integer_rotation(n, True)
    rational = (Fraction(3, 5), Fraction(4, 5))
    binary = (0.6, 0.8)
    theta = math.atan2(4, 3)
    methods = {
        "float_iterate": lambda: pair_iterate(binary, n),
        "float_power": lambda: pair_power(binary, n),
        "trig_direct": lambda: (math.cos(n*theta), math.sin(n*theta)),
        "fraction_iterate": lambda: pair_iterate(rational, n),
        "integer_iterate": lambda: normalized_integer_rotation(n, False),
        "integer_power": lambda: normalized_integer_rotation(n, True),
    }
    names = list(methods)
    values = {key: fn() for key, fn in methods.items()}
    for key in ("fraction_iterate", "integer_iterate", "integer_power"):
        assert values[key] == target
    assert target[0]**2 + target[1]**2 == 1
    times = {key: [] for key in names}
    for i in range(repeats):
        for key in names[i%len(names):] + names[:i%len(names)]:
            start = time.perf_counter_ns()
            value = methods[key]()
            times[key].append((time.perf_counter_ns() - start)/1e6)
            assert value == values[key]
    results = []
    for key in names:
        val = tuple(Fraction(v) for v in values[key])
        errors = [v-t for v,t in zip(val,target)]
        norm_error = val[0]**2 + val[1]**2 - 1
        results.append({"method":key,
                        "median_ms":round(statistics.median(times[key]),6),
                        "min_ms":round(min(times[key]),6),
                        "max_ms":round(max(times[key]),6),
                        "max_coordinate_error":decimal_string(max(map(abs,errors)),10),
                        "signed_norm_squared_error":decimal_string(norm_error,10),
                        "exact":not any(errors)})
    return {"iterations":n,"base":"(3+4i)/5","reference":[decimal_string(t) for t in target],
            "denominator_bits":(5**n).bit_length(),"results":results,
            "note":"Mismo punto final de N giros, no la trayectoria intermedia. Las versiones por potencias y trigonometría directa no producen los N puntos. Conservar exactitud no elimina el crecimiento de enteros."}


def render_html(report):
    """Generar la vista estática a partir del informe medido, sin duplicar cifras."""
    labels = {"float64": "Binario 64 bits", "decimal16": "Decimal · 16 cifras",
              "decimal34": "Decimal · 34 cifras", "fraction": "Fracción reducida",
              "shared_denominator": "Denominador común"}
    descriptions = [
        "Una décima es representable exactamente en decimal, pero no en binario finito.",
        "Un tercio no tiene una representación decimal ni binaria finita. El denominador común permite mantener exactitud sin reducir cada suma.",
        "Al repetir un producto con factores coprimos, el numerador y el denominador crecen. El coste de mantener una fracción exacta también crece."
    ]
    sections = []
    for case, description in zip(report["cases"], descriptions):
        greatest = max(r["median_ms"] for r in case["results"])
        rows = []
        for r in case["results"]:
            width = 100 * r["median_ms"] / greatest
            label = labels[r["method"]]
            error = "0 (exacto)" if r["exact"] else r["signed_error"].replace("E", "e")
            color = "#4b8cb4" if r["method"] == "float64" else "#519d8c" if r["exact"] else "#d49548"
            bits = "" if r["denominator_bits"] is None else f"<small>Denominador: {r['denominator_bits']:,} bits.</small>"
            rows.append(f"""<div class="measurement"><div class="lab-result"><b>{label}</b><span>{r['median_ms']:.4f} ms</span></div>
<div class="bar" aria-hidden="true"><div style="width:{width:.3f}%;background:{color}"></div></div>
<div class="lab-result"><small>Error con signo: {html.escape(error)}</small><small>Rango: {r['min_ms']:.4f}–{r['max_ms']:.4f} ms</small></div>{bits}</div>""")
        title = html.escape(case["name"])
        sections.append(f"""<section data-step="{title}">
<h2>{title} · {case['iterations']:,} operaciones</h2><p>{description}</p>
<p><b>Referencia racional</b>: {html.escape(case['reference_display'])} (mostrada con hasta 18 cifras significativas).</p>
<p class="chart-label">Mediana de tiempo de ejecución · escala lineal dentro de este caso</p>
{''.join(rows)}
<small>El error se obtiene restando al resultado realmente almacenado la referencia racional exacta, antes de redondear para mostrarlo. El color verde indica exactitud del cálculo.</small></section>""")
    third = report["cases"][1]
    result = {r["method"]: r for r in third["results"]}
    a, b = result["float64"]["median_ms"], result["shared_denominator"]["median_ms"]
    ratio = b/a if a else 0
    geometry = report["geometry"]
    g = {r["method"]: r for r in geometry["results"]}
    exact_fast, exact_slow = g["integer_power"]["median_ms"], g["fraction_iterate"]["median_ms"]
    geometry_labels = {"float_iterate": "Binario · iteración",
                       "float_power": "Binario · potencias",
                       "trig_direct": "Trigonometría directa",
                       "fraction_iterate": "Fracciones · iteración",
                       "integer_iterate": "Enteros · dividir al final",
                       "integer_power": "Enteros · potencias"}
    geometry_rows = []
    for r in geometry["results"]:
        w = 100*r["median_ms"]/exact_slow
        color = "#519d8c" if r["exact"] else "#d49548"
        geometry_rows.append(f"""<div class="measurement"><div class="lab-result"><b>{geometry_labels[r['method']]}</b><span>{r['median_ms']:.4f} ms</span></div>
<div class="bar" aria-hidden="true"><div style="width:{w:.3f}%;background:{color}"></div></div>
<small>Error máximo en X o Y: {r['max_coordinate_error']} · error de x²+y²: {r['signed_norm_squared_error']}</small></div>""")
    return f"""<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Fracciones frente a decimales · Galaxiaplanismo Lab</title>
<link rel="stylesheet" href="../style/lab.css"><link rel="stylesheet" href="../style/navigation.css"><link rel="stylesheet" href="../style/wizard.css?v=1">
<link rel="stylesheet" href="solar-outward.css?v=1">
<style>*{{box-sizing:border-box}}.measurement{{padding:7px 0;border-bottom:1px solid var(--line)}}.lab-result{{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;font-variant-numeric:tabular-nums}}.lab-result b,.lab-result span{{font-size:.92rem}}.bar{{height:9px;border-radius:4px;background:var(--panel);overflow:hidden;margin:5px 0}}.bar div{{height:100%;border-radius:4px;min-width:1px}}.chart-label{{color:var(--muted);font-size:.76rem}}.result-pair{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}}.result-pair>div{{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:12px;min-width:0}}.big-result{{font-size:clamp(1.05rem,4vw,1.8rem);font-weight:700;font-variant-numeric:tabular-nums}}code{{overflow-wrap:anywhere}}@media(max-width:650px){{.measurement{{padding:5px 0}}.lab-result b,.lab-result span{{font-size:.83rem}}.lab-result small{{font-size:.72rem}}.result-pair>div{{padding:9px}}}}</style></head>
<body><main><h1>Fracciones frente a decimales</h1><p class="intro">¿Cuánto cuesta calcular sin perder exactitud? Distintas representaciones y algoritmos reorganizados desde sus propias propiedades.</p>
<div data-lab-wizard><section data-step="El resultado"><h2>¿Y si cambiamos el algoritmo?</h2>
<div class="example"><div class="diagram"><svg viewBox="0 0 300 180" role="img" aria-label="Circunferencia unidad y triángulo racional con catetos tres quintos y cuatro quintos">
<circle cx="130" cy="90" r="73" fill="none" stroke="#859bb9" stroke-width="1.5"/><path d="M37 90H223M130 9V171" stroke="#536581" stroke-dasharray="4 4"/><path d="M130 90H173.8V31.6Z" fill="#63afab" fill-opacity=".12" stroke="#80c9b9" stroke-width="2"/>
<path d="M164 90V81H173.8" fill="none" stroke="#80c9b9"/><circle cx="173.8" cy="31.6" r="4" fill="#efd38d"/><g fill="#e1e9fa" font-size="12"><text x="144" y="106">3/5</text><text x="184" y="63">4/5</text><text x="109" y="56">1</text><text x="182" y="27">(3/5, 4/5)</text></g></svg></div>
<div><p>Un giro construido desde las proporciones, sin calcular π, senos ni cosenos:</p><p><code>x′ = (3x − 4y)/5<br>y′ = (4x + 3y)/5</code></p><p>Podemos mantener enteros, dividir al final y calcular el punto de llegada por potencias.</p></div></div>
<div class="result-pair"><div><small>Fracción genérica · 1.000 giros</small><div class="big-result">{exact_slow:.3f} ms</div><small>Error: 0</small></div><div><small>Enteros y potencias</small><div class="big-result">{exact_fast:.3f} ms</div><small>Error: 0</small></div></div>
<p>En esta medición, el algoritmo de enteros por potencias es unas {exact_slow/exact_fast:.0f} veces más rápido que la iteración con fracciones genéricas. La trigonometría directa es aún más rápida, pero no conserva las coordenadas exactas. Solo se compara el punto final.</p>
<div class="line-grid"><button data-next-step="1"><b>Giro racional</b><span>Geometría e implementación</span></button><button data-next-step="2"><b>Sumar 1/10</b><span>Decimal finito</span></button><button data-next-step="3"><b>Sumar 1/3</b><span>Denominador común</span></button><button data-next-step="4"><b>Multiplicar 1,001</b><span>Crecimiento del denominador</span></button><button data-next-step="5"><b>Método y procedencia</b><span>Reproducir la medición</span></button></div><p><a href="../pi/">← π y sensibilidad numérica</a></p></section>
<section data-step="Geometría racional"><h2>1.000 giros, seis algoritmos</h2><p>La transformación (3+4i)/5 tiene módulo exactamente uno. Hacemos la composición como producto de pares: (a,b)·(c,d) = (ac−bd,ad+bc). Calculamos (3+4i)<sup>n</sup>/5<sup>n</sup> con enteros; por cuadrados sucesivos hacen falta O(log n) productos de pares, aunque el tamaño de los enteros crece. Para obtener todos los puntos haría falta otro algoritmo.</p>
<p><b>Referencia final:</b> ({geometry['reference'][0]}, {geometry['reference'][1]}) mostrada con 18 cifras. El denominador 5<sup>1000</sup> tiene {geometry['denominator_bits']} bits.</p>
<p class="chart-label">Mediana de ejecución · verde: exacto · naranja: aproximado</p>
{''.join(geometry_rows)}
<small>Para un único punto final, la trigonometría directa y las potencias binarias son controles más justos que un bucle. Sus tiempos tan cortos son orientativos. No representa una órbita física. El giro no es un múltiplo racional conocido de π; deriva de un punto racional de la circunferencia. No todos los giros tienen coordenadas racionales exactas.</small></section>
{''.join(sections)}
<section data-step="Método y procedencia"><h2>Reproducir antes de generalizar</h2>
<p>Medición local: {html.escape(report['implementation'])} {html.escape(report['python'])}, {html.escape(report['architecture'])}; {report['repeats']} repeticiones por método, calentamiento previo y rotación del orden. Se excluyen conversión inicial de operandos y formateo. Decimal usa 16 o 34 cifras significativas y redondeo al par; no decimales fijos tras la coma. Los resultados exactos se comparan como racionales.</p>
<p>Se miden implementaciones, no solo el coste matemático abstracto. El bucle Python, el hardware y la carga del equipo influyen. Las sumas aprovechan denominador común; por otro lado, la geometría explota un patrón racional y aplaza las divisiones, con control del crecimiento de enteros. Las mediciones por potencias no generan la secuencia completa de puntos.</p>
<p><a href="number-representations.py">Código Python</a> · <a href="data/number-representations.json">Resultados JSON</a>. Ejecutar: <code>python research/number-representations.py</code>. Para regenerar la vista: <code>python research/number-representations.py --html research/data/number-representations.json</code>.</p>
<h3>Historia sin una única escala de progreso</h3><p>El Papiro Rhind muestra fracciones unitarias egipcias. Al-Uqlidisi trató las fracciones decimales en el siglo X, antes de al-Kashi y Stevin. Barbara J. Williams y María del Carmen Jorge y Jorge (2008) reconstruyeron algoritmos de medición acolhuas con unidades relacionadas; sus métodos no deben valorarse solo desde nuestra notación.</p>
<p><a href="https://mathworld.wolfram.com/RhindPapyrus.html">Papiro Rhind</a> · <a href="https://mathshistory.st-andrews.ac.uk/Biographies/Al-Uqlidisi/">Al-Uqlidisi</a> · <a href="https://doi.org/10.1126/science.1153976">Aritmética acolhua</a> · <a href="https://docs.python.org/3/library/fractions.html">Fraction</a> · <a href="https://docs.python.org/3/library/decimal.html">Decimal</a>.</p>
<p><b>Aplicación:</b> en una trayectoria conservar fracciones para subdivisiones, proporciones y ángulos racionales en vueltas antes de evaluar senos y cosenos. π es irracional: expresarlo como 22/7 no lo convierte en valor exacto. Comparar después la precisión y el coste de la fase trigonométrica, sin atribuir errores numéricos a cambios físicos.</p><p><a href="../euclid/#inverse-geometry">Ingeniería geométrica inversa</a> · <a href="../pi/vector-trace.html">Trazabilidad vectorial</a> · <a href="../bias/#procedencia">Auditoría de procedencia</a>.</p>
</section></div></main><script src="../lib/page-wizard.js?v=2"></script><script defer src="../lib/navigation.js"></script></body></html>"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repeats", type=int, default=9)
    parser.add_argument("--html", metavar="REPORT_JSON", help="Renderizar una medición guardada sin repetir el benchmark")
    args = parser.parse_args()
    if args.html:
        with open(args.html, encoding="utf-8") as file:
            print(render_html(json.load(file)))
        return
    if args.repeats < 3:
        parser.error("Se necesitan al menos tres repeticiones")
    cases = [
        ("Sumar una décima", "sum", 1, 10, 100000),
        ("Sumar un tercio", "sum", 1, 3, 100000),
        ("Multiplicar por 1,001", "mul", 1001, 1000, 1000),
    ]
    report = {
        "python": platform.python_version(),
        "implementation": platform.python_implementation(),
        "architecture": platform.machine(),
        "repeats": args.repeats,
        "rounding": "ROUND_HALF_EVEN",
        "notes": "Mediana de tiempo de ejecución local, no comparación universal. Se excluye la conversión inicial de operandos y el cálculo de errores. Decimal16/34 usan cifras significativas, no cifras fijas tras la coma.",
        "cases": [benchmark(*case, args.repeats) for case in cases],
        "geometry": geometry_benchmark(1000, args.repeats),
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
