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


def reduce_pair(n, d):
    if d == 0:
        raise ZeroDivisionError("denominador cero")
    if d < 0:
        n, d = -n, -d
    gcd = math.gcd(n, d)
    return n // gcd, d // gcd


def finite_decimal_places(d):
    """Denominador positivo, ya reducido. None si la expansión decimal es periódica."""
    if d <= 0:
        raise ValueError("denominador positivo")
    twos = fives = 0
    while d % 2 == 0:
        twos += 1
        d //= 2
    while d % 5 == 0:
        fives += 1
        d //= 5
    return max(twos, fives) if d == 1 else None


def mixed_sum(terms):
    """Dos rutas exactas: decimal de punto fijo y fracciones por denominador.

    Compila una vez por par de entrada, mantiene enteros durante el bucle y
    combina ambos acumuladores al final. No redondea fracciones periódicas.
    """
    plans = {}
    max_places = 0
    for term in dict.fromkeys(terms):
        n, d = reduce_pair(*term)
        places = finite_decimal_places(d)
        if places is not None:
            max_places = max(max_places, places)
        plans[term] = (n, d, places)
    scale = 10**max_places
    compiled = {term: (n * (scale // d), 0) if places is not None else (n, d)
                for term, (n, d, places) in plans.items()}
    decimals = 0
    periodic = {}
    for term in terms:
        n, d = compiled[term]
        if d == 0:
            decimals += n
        else:
            periodic[d] = periodic.get(d, 0) + n
    result = Fraction(decimals, scale)
    for d, n in periodic.items():
        result += Fraction(n, d)
    return result


def grouped_rationals(terms):
    """Control exacto: agrupar TODOS los denominadores sin estrategia decimal."""
    compiled = {term: reduce_pair(*term) for term in dict.fromkeys(terms)}
    totals = {}
    for term in terms:
        n, d = compiled[term]
        totals[d] = totals.get(d, 0) + n
    return sum((Fraction(n, d) for d, n in totals.items()), Fraction(0))


def mixed_basic(terms, factory, zero):
    # Todos los métodos preparan operandos dentro de la medición.
    lookup = {term: factory(*term) for term in dict.fromkeys(terms)}
    total = zero
    for term in terms:
        total += lookup[term]
    return total


def mixed_decimal(terms, prec):
    with localcontext() as ctx:
        ctx.prec = prec
        ctx.rounding = ROUND_HALF_EVEN
        return mixed_basic(terms, lambda n, d: Decimal(n)/Decimal(d), Decimal(0))


def mixed_benchmark(repeats, blocked=False):
    motif = [(1,2), (1,3), (1,8), (2,3), (-1,5), (1,7), (6,7), (3,40)]
    # Motivo determinista: 4 términos decimales finitos y 4 periódicos, con cancelación.
    terms = [term for term in motif for _ in range(10000)] if blocked else motif * 10000
    expected = sum((Fraction(*t) for t in motif), Fraction(0))*10000
    methods = {
        "float64": lambda: mixed_basic(terms, lambda n,d:n/d, 0.0),
        "decimal16": lambda: mixed_decimal(terms, 16),
        "decimal34": lambda: mixed_decimal(terms, 34),
        "fraction": lambda: mixed_basic(terms, Fraction, Fraction(0)),
        "grouped": lambda: grouped_rationals(terms),
        "hybrid": lambda: mixed_sum(terms),
    }
    names = list(methods)
    values = {key: fn() for key, fn in methods.items()}
    assert all(values[key] == expected for key in ("fraction", "grouped", "hybrid"))
    times = {key: [] for key in names}
    for i in range(repeats):
        for key in names[i%len(names):] + names[:i%len(names)]:
            start = time.perf_counter_ns()
            value = methods[key]()
            times[key].append((time.perf_counter_ns()-start)/1e6)
            assert value == values[key]
    rows = []
    for key in names:
        error = Fraction(values[key]) - expected
        rows.append({"method":key,"median_ms":round(statistics.median(times[key]),6),
                     "min_ms":round(min(times[key]),6),"max_ms":round(max(times[key]),6),
                     "value":decimal_string(Fraction(values[key])),
                     "signed_error":decimal_string(error,10),"exact":error==0})
    return {"order":"blocks" if blocked else "alternating","iterations":len(terms),"motif":[f"{n}/{d}" for n,d in motif],
            "finite_terms":sum(finite_decimal_places(reduce_pair(*t)[1]) is not None for t in terms),
            "periodic_terms":sum(finite_decimal_places(reduce_pair(*t)[1]) is None for t in terms),
            "reference_display":decimal_string(expected),"repeats":repeats,"results":rows,
            "note":"Medición de principio a fin, incluye la preparación y clasificación de los pares únicos, el bucle y la combinación final. Los términos son idénticos, las agrupaciones cambian el orden de suma. No mide memoria."}


def threshold_audit(terms, threshold):
    """Filtro para sumas de pares enteros pequeños, usando intervalos hacia fuera.

    Decide solo cuando todo el intervalo queda a un lado del umbral racional.
    Si incluye el umbral, revisa con la suma híbrida exacta. La entrada se
    conserva; no intenta reconstruir la fracción desde un float redondeado.
    """
    terms = tuple(terms)
    low = high = approximate = 0.0
    for n, d in terms:
        if not (abs(n) <= 2**53 and 0 < d <= 2**53):
            raise ValueError("Filtro limitado a enteros pequeños y denominadores positivos")
        value = n/d
        approximate += value
        low = math.nextafter(low + math.nextafter(value, -math.inf), -math.inf)
        high = math.nextafter(high + math.nextafter(value, math.inf), math.inf)
    if not all(math.isfinite(x) for x in (low, high, approximate)):
        raise ValueError("Filtro requiere valores finitos")
    threshold = Fraction(threshold)
    if Fraction(high) < threshold:
        sign, route = -1, "interval"
    elif Fraction(low) > threshold:
        sign, route = 1, "interval"
    else:
        exact = mixed_sum(terms)
        sign = (exact > threshold) - (exact < threshold)
        route = "exact"
    return {"approximate":repr(approximate), "low":repr(low), "high":repr(high),
            "threshold":str(threshold), "sign":sign, "route":route}


def audit_examples():
    terms = [(1,3)]*3
    return [dict(operands=["1/3"]*3, **threshold_audit(terms, t))
            for t in (Fraction(9,10), Fraction(1), Fraction(11,10))]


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
    def ms(value):
        return f"{value:.3f}".replace(".", ",")
    def error_display(value):
        if Decimal(value) == 0:
            return "0"
        coefficient, exponent = f"{float(value):.2e}".split("e")
        return coefficient.replace(".", ",") + "e" + str(int(exponent)).replace("-", "−")
    ordered = ["fraction_iterate","integer_iterate","integer_power","float_iterate","float_power","trig_direct"]
    intro_table = "".join(
        f'<tr class="{"preferred" if key=="integer_power" else ""}"><th scope="row">{geometry_labels[key]}</th><td>{ms(g[key]["median_ms"])}</td><td class="{"exact" if g[key]["exact"] else ""}">{error_display(g[key]["max_coordinate_error"])}</td></tr>'
        for key in ordered
    )
    mixed = report["mixed"]
    blocked = report["mixed_blocked"]
    mix_labels = {**labels, "grouped":"Fracciones agrupadas", "hybrid":"Ruta híbrida"}
    mix_results = {row["method"]:row for row in mixed["results"]}
    block_results = {row["method"]:row for row in blocked["results"]}
    mix_rows = []
    for key in mix_results:
        arow, brow = mix_results[key], block_results[key]
        mix_rows.append(f'<tr class="{"preferred" if key=="hybrid" else ""}"><th scope="row">{mix_labels[key]}</th><td>{ms(arow["median_ms"])} ms<small>ε: {error_display(arow["signed_error"])}</small></td><td>{ms(brow["median_ms"])} ms<small>ε: {error_display(brow["signed_error"])}</small></td></tr>')
    audit_rows = []
    for row in report["audit_examples"]:
        sign = {1:"Mayor",0:"Igual", -1:"Menor"}[row["sign"]]
        route = "Revisión exacta" if row["route"] == "exact" else "Intervalo suficiente"
        audit_rows.append(f'<tr><th scope="row">{row["threshold"]}</th><td>{route}</td><td>{sign}</td></tr>')
    audit = report["audit_examples"][0]
    speedup = block_results["fraction"]["median_ms"]/block_results["hybrid"]["median_ms"]
    return f"""<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Fracciones frente a decimales · Galaxiaplanismo Lab</title><meta name="description" content="Compara el rendimiento y la precisión numérica de representaciones racionales, enteras y binarias mediante experimentos computacionales."><meta name="author" content="José Luis Iriarte Madurga"><link rel="canonical" href="https://jiriartem.github.io/Galaxiaplanism-lab/research/number-representations.html"><meta property="og:title" content="Fracciones frente a decimales"><meta property="og:description" content="Compara el rendimiento y la precisión numérica de representaciones racionales, enteras y binarias mediante experimentos computacionales."><meta property="og:url" content="https://jiriartem.github.io/Galaxiaplanism-lab/research/number-representations.html"><meta property="og:type" content="website"><script type="application/ld+json">{{"@context": "https://schema.org", "@type": "WebPage", "name": "Fracciones frente a decimales", "description": "Compara el rendimiento y la precisión numérica de representaciones racionales, enteras y binarias mediante experimentos computacionales.", "url": "https://jiriartem.github.io/Galaxiaplanism-lab/research/number-representations.html", "inLanguage": "es", "isPartOf": {{"@type": "WebSite", "name": "Galaxiaplanismo Lab", "url": "https://jiriartem.github.io/Galaxiaplanism-lab/"}}, "creator": {{"@type": "Person", "name": "José Luis Iriarte Madurga"}}}}</script>
<link rel="stylesheet" href="../style/lab.css"><link rel="stylesheet" href="../style/navigation.css"><link rel="stylesheet" href="../style/wizard.css?v=1">
<link rel="stylesheet" href="solar-outward.css?v=1">
<style>*{{box-sizing:border-box}}.measurement{{padding:7px 0;border-bottom:1px solid var(--line)}}.lab-result{{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;font-variant-numeric:tabular-nums}}.lab-result b,.lab-result span{{font-size:.92rem}}.bar{{height:9px;border-radius:4px;background:var(--panel);overflow:hidden;margin:5px 0}}.bar div{{height:100%;border-radius:4px;min-width:1px}}.chart-label{{color:var(--muted);font-size:.76rem}}.result-pair{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}}.result-pair>div{{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:12px;min-width:0}}.big-result{{font-size:clamp(1.05rem,4vw,1.8rem);font-weight:700;font-variant-numeric:tabular-nums}}.results-table{{width:100%;border-collapse:collapse;table-layout:fixed;font-size:.88rem;font-variant-numeric:tabular-nums}}.results-table th,.results-table td{{padding:7px 6px;border-bottom:1px solid var(--line);text-align:left;overflow-wrap:anywhere;vertical-align:middle}}.results-table th:first-child{{width:46%;font-weight:550}}.results-table td:not(:first-child){{text-align:right}}.results-table thead th{{font-weight:600;background:var(--surface)}}.results-table .preferred{{background:rgba(81,157,140,.13)}}.results-table .exact{{color:#228063;font-weight:650}}.highlight{{border-left:3px solid #519d8c;padding:8px 10px;margin:9px 0;background:rgba(81,157,140,.08);font-size:.9rem}}.equation{{font-variant-numeric:tabular-nums;font-weight:600;overflow-wrap:anywhere}}.result-pair>[data-active="true"]{{border:2px solid #519d8c;background:rgba(81,157,140,.08)}}.lab-panel input[type=range]{{width:100%}}code{{overflow-wrap:anywhere}}@media(prefers-color-scheme:dark){{.results-table .exact{{color:#8edbc3}}}}@media(max-width:650px){{.measurement{{padding:5px 0}}.lab-result b,.lab-result span{{font-size:.83rem}}.lab-result small{{font-size:.72rem}}.result-pair>div{{padding:9px}}.results-table{{font-size:.77rem}}.results-table th,.results-table td{{padding:6px 4px}}.results-table small{{font-size:.67rem}}}}</style></head>
<body><main><h1>Fracciones frente a decimales</h1><p class="intro">¿Cuánto cuesta calcular sin perder exactitud? Distintas representaciones y algoritmos reorganizados desde sus propias propiedades.</p>
<div data-lab-wizard><section data-step="Resultados" id="resultados"><h2>¿Y si cambiamos el algoritmo?</h2>
<p>1.000 giros: mismo punto final, seis métodos. Medición en Python, mediana de nueve ejecuciones.</p>
<table class="results-table"><thead><tr><th scope="col">Algoritmo</th><th scope="col">Tiempo (ms)</th><th scope="col">Error máx.</th></tr></thead><tbody>{intro_table}</tbody></table>
<p class="highlight"><b>{exact_slow/exact_fast:.0f}×</b> más rápido que las fracciones convencionales y sin error racional. La trigonometría directa es aún más rápida, pero aproximada.</p>
<small>Comparamos el rendimiento y la precisión numérica al calcular el punto final. Los tiempos dependen de la implementación y del equipo.</small>
<div class="line-grid"><button data-next-step="1"><b>Repensar el pasado</b><span>De dónde viene la idea</span></button><button data-next-step="2"><b>Elegir el camino</b><span>Decimal o fracción</span></button><button data-next-step="3"><b>Nuevo ensayo</b><span>80.000 operaciones mixtas</span></button><button data-next-step="4"><b>Repasar despacio</b><span>Precisión adaptativa</span></button></div><p><a href="../pi/">← π y sensibilidad numérica</a></p></section>
<section data-step="Repensar el pasado" id="historia"><h2>¿La mejor herramienta para qué?</h2>
<p>Adoptar una notación facilita unas tareas y condiciona otras. No confundir la difusión histórica de los decimales con que todas las fracciones sean computacionalmente inferiores.</p>
<div class="research-card"><h3>Otras representaciones, otros algoritmos</h3><p>El Papiro Rhind muestra fracciones unitarias egipcias. Al-Uqlidisi trató las fracciones decimales en el siglo X, antes de al-Kashi y Stevin. Barbara J. Williams y María del Carmen Jorge y Jorge (2008) reconstruyeron algoritmos de medición acolhuas con unidades relacionadas.</p><small><a href="https://mathworld.wolfram.com/RhindPapyrus.html">Papiro Rhind</a> · <a href="https://mathshistory.st-andrews.ac.uk/Biographies/Al-Uqlidisi/">Al-Uqlidisi</a> · <a href="https://doi.org/10.1126/science.1153976">Aritmética acolhua</a></small></div>
<p>Estudiar los métodos históricos desde sus propios fundamentos y explorar sus posibles conexiones con los algoritmos actuales. Revisar quién pudo observar y calcular, quién dejó registros y quién recibió crédito; también el sesgo hacia la herramienta más familiar.</p>
<div class="case"><h3>Innovar desde la representación</h3><p>1. Conservar el problema y la respuesta que se pide. 2. Reconstruir el cálculo desde las propiedades de la representación. 3. Medir coste y error frente a controles. 4. Cambiar de camino cuando cambian las condiciones.</p></div>
<p><a href="../bias/#procedencia">Auditoría de procedencia, género y poder</a> · <a href="../euclid/#inverse-geometry">Ingeniería geométrica inversa</a></p></section>
<section data-step="Elegir el camino" id="hibrido"><h2>El algoritmo no necesita casarse con una notación</h2>
<p>En base diez, una fracción reducida termina si su denominador solo contiene factores 2 y 5. Si contiene otro primo, es periódica. Por ejemplo, 1/5 es decimal exacta, pero no binaria finita. 1/2 sí puede ser ambos.</p>
<div class="lab-panel">
<h3>Prueba: 1/2 + varias fracciones</h3>
<label for="route-denominator">Denominador de la fracción: <output id="route-denominator-value">3</output> (2–20)</label><input id="route-denominator" type="range" min="2" max="20" value="3">
<label for="route-repetitions">Repeticiones: <output id="route-repetitions-value">3</output> (1–20)</label><input id="route-repetitions" type="range" min="1" max="20" value="3">
<p id="route-expression" class="equation">1/2 + 3 × 1/3</p><p><b>Ruta para la entrada:</b> <output id="route-input">Racional exacta · 1/3</output></p>
<div class="result-pair"><div id="route-decimal-card" data-active="false"><small>Acumulador decimal finito</small><div class="big-result" id="route-decimal">0,5</div></div><div id="route-periodic-card" data-active="true"><small>Acumulador racional</small><div class="big-result" id="route-periodic">1</div></div></div>
<div class="highlight" aria-live="polite"><small>Combinar y volver a clasificar</small><div class="big-result" id="route-final">3/2 = 1,5</div><small id="route-explanation">El resultado vuelve a un decimal finito.</small></div>
</div>
<small>Demostración con enteros BigInt en el navegador; el ensayo de tiempos siguiente usa Python. No reconstruye la fracción desde una aproximación decimal: conserva numerador y denominador originales.</small>
</section>
<section data-step="Ensayo híbrido" id="ensayo-hibrido"><h2>80.000 sumas, dos órdenes</h2>
<p>Sumamos 10.000 veces los ocho términos <b>{' + '.join(mixed['motif']).replace('+ -','− ')}</b>. La mitad son decimales finitos y la otra mitad periódicos. Referencia exacta: {mixed['reference_display']}. Alternamos los términos o los agrupamos por bloques en el orden mostrado.</p>
<table class="results-table"><thead><tr><th scope="col">Método</th><th scope="col">Alternado</th><th scope="col">Por bloques</th></tr></thead><tbody>{''.join(mix_rows)}</tbody></table>
<p class="highlight"><b>{speedup:.1f}×</b> frente a fracciones genéricas en el ensayo por bloques, con error cero. El control de fracciones agrupadas también es exacto y está cerca en rendimiento.</p>
<small>ε = error con signo. Misma suma matemática, distinto orden de operaciones. Los métodos aproximados acertaron en el patrón alternado, no en el agrupado. La ruta híbrida no gana siempre: incluye clasificar, preparar y combinar los acumuladores. Los controles de velocidad varían entre ejecuciones. No se midió memoria. 9 repeticiones por método.</small></section>
<section data-step="Repasar despacio" id="revision"><h2>¿Cuándo deja de bastar el cálculo rápido?</h2>
<p>Al sumar tres tercios en binario, el resultado mostrado es {audit['approximate']}. Pero para una decisión exacta no basta mirar ese número. Acotamos el resultado con redondeo hacia fuera.</p>
<div class="case"><small>Intervalo conservador del ejemplo</small><p class="equation">[{audit['low']}, {audit['high']}]</p><small>La entrada exacta se conserva. Si el intervalo incluye el umbral, se repite el cálculo de forma exacta.</small></div>
<table class="results-table"><thead><tr><th scope="col">Umbral</th><th scope="col">Camino</th><th scope="col">Resultado</th></tr></thead><tbody>{''.join(audit_rows)}</tbody></table>
<p><b>Prueba de decisión, no de velocidad:</b> lejos de la frontera, el intervalo basta. Si la frontera está dentro, se revisa el resultado con fracciones y se confirma que es igual a 1. No aplicamos el filtro a cálculos arbitrarios sin una cota válida.</p>
<p>Antecedente: Shewchuk, J. R. (1997). <a href="https://doi.org/10.1007/PL00009321"><em>Adaptive Precision Floating-Point Arithmetic and Fast Robust Geometric Predicates</em></a>. <em>Discrete &amp; Computational Geometry</em>, 18(3), 305–363. DOI: 10.1007/PL00009321. <a href="https://www.cs.cmu.edu/~quake/robust.html">Página del autor y código</a>.</p><p>Véase también <a href="https://doc.cgal.org/4.12.2/Kernel_23/classCGAL_1_1Filtered__predicate.html">CGAL · predicados filtrados</a>. Nuestro ejemplo combina una decisión acotada con la selección de representación racional o decimal, explorando una aplicación propia de estas técnicas.</p></section>
<section data-step="Geometría racional"><h2>1.000 giros, seis algoritmos</h2><div class="example"><div class="diagram"><svg viewBox="0 0 300 180" role="img" aria-label="Circunferencia unidad y triángulo racional con catetos tres quintos y cuatro quintos">
<circle cx="130" cy="90" r="73" fill="none" stroke="#859bb9" stroke-width="1.5"/><path d="M37 90H223M130 9V171" stroke="#536581" stroke-dasharray="4 4"/><path d="M130 90H173.8V31.6Z" fill="#63afab" fill-opacity=".12" stroke="#80c9b9" stroke-width="2"/>
<path d="M164 90V81H173.8" fill="none" stroke="#80c9b9"/><circle cx="173.8" cy="31.6" r="4" fill="#efd38d"/><g fill="#e1e9fa" font-size="12"><text x="144" y="106">3/5</text><text x="184" y="63">4/5</text><text x="109" y="56">1</text><text x="182" y="27">(3/5, 4/5)</text></g></svg></div>
<div><p>Un giro construido desde las proporciones, sin calcular π, senos ni cosenos:</p><p><code>x′ = (3x − 4y)/5<br>y′ = (4x + 3y)/5</code></p><p>Podemos mantener enteros, dividir al final y calcular el punto de llegada por potencias.</p></div></div><p>La transformación (3+4i)/5 tiene módulo exactamente uno. Hacemos la composición como producto de pares: (a,b)·(c,d) = (ac−bd,ad+bc). Calculamos (3+4i)<sup>n</sup>/5<sup>n</sup> con enteros; por cuadrados sucesivos hacen falta O(log n) productos de pares, aunque el tamaño de los enteros crece. Para obtener todos los puntos haría falta otro algoritmo.</p>
<p><b>Referencia final:</b> ({geometry['reference'][0]}, {geometry['reference'][1]}) mostrada con 18 cifras. El denominador 5<sup>1000</sup> tiene {geometry['denominator_bits']} bits.</p>
<p class="chart-label">Mediana de ejecución · verde: exacto · naranja: aproximado</p>
{''.join(geometry_rows)}
<small>Para un único punto final, la trigonometría directa y las potencias binarias son controles más justos que un bucle. Sus tiempos tan cortos son orientativos. El ejemplo estudia la construcción geométrica de una trayectoria mediante rotaciones. El giro no es un múltiplo racional conocido de π; deriva de un punto racional de la circunferencia. No todos los giros tienen coordenadas racionales exactas.</small></section>
{''.join(sections)}
<section data-step="Método y procedencia"><h2>Reproducir antes de generalizar</h2>
<p>Medición local: {html.escape(report['implementation'])} {html.escape(report['python'])}, {html.escape(report['architecture'])}; {report['repeats']} repeticiones por método, calentamiento previo y rotación del orden. Las primeras mediciones excluyen la conversión inicial; el nuevo ensayo de operaciones mixtas incluye la preparación de operandos. Todas excluyen el formateo. Decimal usa 16 o 34 cifras significativas y redondeo al par; no decimales fijos tras la coma. Los resultados exactos se comparan como racionales.</p>
<p>Se miden implementaciones, no solo el coste matemático abstracto. El bucle Python, el hardware y la carga del equipo influyen. Las sumas aprovechan denominador común; por otro lado, la geometría explota un patrón racional y aplaza las divisiones, con control del crecimiento de enteros. Las mediciones por potencias no generan la secuencia completa de puntos.</p>
<p><a href="number-representations.py">Código Python</a> · <a href="data/number-representations.json">Resultados JSON</a>. Ejecutar: <code>python research/number-representations.py</code>. Para regenerar la vista: <code>python research/number-representations.py --html research/data/number-representations.json</code>. Controles: <code>python -m unittest discover -s tests -p test_number_representations.py</code>.</p>
<h3>Historia sin una única escala de progreso</h3><p>El Papiro Rhind muestra fracciones unitarias egipcias. Al-Uqlidisi trató las fracciones decimales en el siglo X, antes de al-Kashi y Stevin. Barbara J. Williams y María del Carmen Jorge y Jorge (2008) reconstruyeron algoritmos de medición acolhuas con unidades relacionadas; sus métodos no deben valorarse solo desde nuestra notación.</p>
<p><a href="https://mathworld.wolfram.com/RhindPapyrus.html">Papiro Rhind</a> · <a href="https://mathshistory.st-andrews.ac.uk/Biographies/Al-Uqlidisi/">Al-Uqlidisi</a> · <a href="https://doi.org/10.1126/science.1153976">Aritmética acolhua</a> · <a href="https://docs.python.org/3/library/fractions.html">Fraction</a> · <a href="https://docs.python.org/3/library/decimal.html">Decimal</a>.</p>
<p><b>Aplicación:</b> en una trayectoria conservar fracciones para subdivisiones, proporciones y ángulos racionales en vueltas antes de evaluar senos y cosenos. π es irracional: expresarlo como 22/7 no lo convierte en valor exacto. Comparar después la precisión y el coste de la fase trigonométrica, sin atribuir errores numéricos a cambios físicos.</p><p><a href="../euclid/#inverse-geometry">Ingeniería geométrica inversa</a> · <a href="../pi/vector-trace.html">Trazabilidad vectorial</a> · <a href="../bias/#procedencia">Auditoría de procedencia</a>.</p>
</section></div></main><script src="../lib/page-wizard.js?v=2"></script><script src="../lib/model-loader.js" data-entry="research/number-representations.js"></script><script defer src="../lib/navigation.js"></script></body></html>"""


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
        "notes": "Mediana de tiempo local, no comparación universal. En los casos iniciales se excluye la conversión de operandos; en los ensayos mixtos se incluye la clasificación. El cálculo de errores queda fuera. Decimal16/34 usan cifras significativas.",
        "cases": [benchmark(*case, args.repeats) for case in cases],
        "geometry": geometry_benchmark(1000, args.repeats),
        "mixed": mixed_benchmark(args.repeats),
        "mixed_blocked": mixed_benchmark(args.repeats, blocked=True),
        "audit_examples": audit_examples(),
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
