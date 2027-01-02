"""End-to-end web checks under the same URL prefix as GitHub project Pages.

Run after: python -m pip install -r tests/browser-requirements.txt
           python -m playwright install chromium
           python tests/browser_smoke.py
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import tempfile
from threading import Thread
import unittest
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
MODEL_COUNT = len(json.loads((ROOT / 'catalog' / 'models.json').read_text(encoding='utf-8')))
PREFIX = 'Galaxiaplanism-lab'
MOBILE = {'viewport': {'width': 390, 'height': 844},
          'is_mobile': True, 'has_touch': True, 'device_scale_factor': 2}


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


class BrowserSmoke(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(cls.temp.cleanup)
        (Path(cls.temp.name) / PREFIX).symlink_to(ROOT, target_is_directory=True)
        cls.server = ThreadingHTTPServer(
            ('127.0.0.1', 0), partial(QuietHandler, directory=cls.temp.name))
        Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.addClassCleanup(cls.server.server_close)
        cls.addClassCleanup(cls.server.shutdown)
        cls.base = f'http://127.0.0.1:{cls.server.server_port}/{PREFIX}/'
        cls.playwright = sync_playwright().start()
        cls.addClassCleanup(cls.playwright.stop)
        cls.browser = cls.playwright.chromium.launch()
        cls.addClassCleanup(cls.browser.close)

    def open(self, url, mobile=False):
        context = self.browser.new_context(**(MOBILE if mobile else
            {'viewport': {'width': 1280, 'height': 800}}))
        self.addCleanup(context.close)
        page = context.new_page()
        page.set_default_timeout(20000)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.on('response', lambda response: errors.append(
            f'HTTP {response.status}: {response.url}'
        ) if response.status >= 400 and response.url.startswith(self.base)
             and not response.url.endswith('favicon.ico') else None)
        self.addCleanup(lambda: self.assertEqual(errors, []))
        response = page.goto(self.base + url, wait_until='load')
        self.assertTrue(response.ok)
        return page

    def test_inverse_observation_game(self):
        for mobile in (False, True):
            with self.subTest(mobile=mobile):
                page = self.open('research/inverse-observation.html', mobile)
                expect(page.locator('#obsStatus')).to_contain_text('gafas')
                original = page.locator('#observed').evaluate('(c)=>c.toDataURL()')
                page.locator('#distance').evaluate("(el)=>{el.value=3;el.dispatchEvent(new Event('input',{bubbles:true}))}")
                page.wait_for_function("(old)=>document.getElementById('observed').toDataURL()!==old", arg=original)
                page.locator('#saveReal').click()
                expect(page.locator('#pairResult')).to_contain_text('Mismos parámetros')
                original_pair = page.locator('#pairDouble').evaluate('(c)=>c.toDataURL()')
                page.locator('#pairSeparation').evaluate("(el)=>{el.value=1.5;el.dispatchEvent(new Event('input',{bubbles:true}))}")
                page.wait_for_function("(old)=>document.getElementById('pairDouble').toDataURL()!==old", arg=original_pair)
                page.locator('#pairFit').click()
                expect(page.locator('#pairResult')).to_contain_text('96 configuraciones por hipótesis', timeout=20000)
                expect(page.locator('#pairSingleScore')).to_contain_text('RMSE')
                expect(page.locator('#pairDoubleScore')).to_contain_text('RMSE')
                page.locator('#pairSave').click()
                expect(page.locator('#pairMessage')).to_contain_text('Comparación guardada')
                page.locator('#histSun').click()
                expect(page.locator('#historyStatus')).to_contain_text('14/02/1990')
                expect(page.locator('#historyStatus')).to_contain_text('cualitativa')
                page.locator('#histPermanence').fill('Mismo objeto documentado')
                page.locator('#histChange').fill('Distinta banda, observador e instrumento')
                page.locator('#histProvenance').fill('Créditos NASA/JPL; faltan roles individuales')
                page.locator('#saveHistory').click()
                expect(page.locator('#historyAward')).to_contain_text('Arqueólogo de fotones')
                page.locator('#next').click()
                page.locator('#capture').click()
                page.locator('#band').select_option('radio')
                page.locator('#reserve').click()
                page.locator('#reveal').click()
                expect(page.locator('#award')).to_contain_text('El objeto era')
                expect(page.locator('#award')).to_contain_text('Doctor Honoris Duda')
                expect(page.locator('#award')).to_contain_text('Has sabido reconocer que faltaba información.')
                expect(page.locator('#trophyCount')).to_have_text('2 / 9')
                expect(page.locator('#trophyShelf .trophy')).to_have_count(9)
                expect(page.locator('#trophyShelf')).to_contain_text('La flauta de Bartolo')
                expect(page.locator('#trophyShelf')).to_contain_text('Demasiada puntería')
                expect(page.locator('#trophyShelf')).to_contain_text('Pulpo como animal de compañía')
                expect(page.locator('#trophyShelf')).to_contain_text('Houston, tenemos una hipótesis')
                expect(page.locator('#trophyShelf')).to_contain_text('Metedura de pata reproducible')
                page.locator('#newCase').click()
                page.locator('#capture').click()
                page.locator('#guess').select_option('pulpo')
                page.locator('#reveal').click()
                expect(page.locator('#award')).to_contain_text('Pulpo como animal de compañía')
                expect(page.locator('#award')).to_contain_text('Demasiada puntería')
                expect(page.locator('#trophyCount')).to_have_text('4 / 9')
                page.locator('#newCase').click()
                page.locator('#band').select_option('visible')
                page.locator('#capture').click()
                page.locator('#capture').click()
                page.locator('#archiveRepeats').click()
                expect(page.locator('#captures')).to_contain_text('Archivo · repetición')
                page.locator('#band').select_option('radio')
                page.locator('#reserve').click()
                page.locator('#biasAudit').select_option('seleccion')
                expect(page.locator('#biasStatus')).to_contain_text('riesgo de selección')
                page.locator('#reveal').click()
                expect(page.locator('#award')).to_contain_text('Doctor Honoris Empacho')
                expect(page.locator('#award')).to_contain_text('Inspector de sesgos')
                expect(page.locator('#trophyCount')).to_have_text('6 / 9')
                page.locator('#next').click()
                page.locator('#hypDistance').select_option('5')
                expect(page.locator('#hypStatus')).to_contain_text('Fuera del intervalo')
                page.locator('#saveHyp').click()
                page.locator('#next').click()
                expect(page.locator('#journal')).to_contain_text('Prueba sintética')
                expect(page.locator('#journal')).to_contain_text('Estudio comparativo histórico')
                expect(page.locator('#journal')).to_contain_text('Comparación conceptual · una esfera frente a dos')
                self.assertTrue(page.locator('main').evaluate('el => el.scrollWidth <= el.clientWidth + 1'))

    def test_navigation_categories(self):
        names = ['Inicio', 'Observación', 'Fundamentos', 'Experimentación',
                 'Investigación', 'Archivo y documentación']
        for mobile in (False, True):
            with self.subTest(mobile=mobile):
                page = self.open('index.html', mobile)
                nav = page.get_by_role('navigation', name='Navegación del laboratorio')
                self.assertEqual(nav.locator('.lab-category').all_text_contents(), names)
                groups = page.locator('.home-menu .menu-group')
                self.assertEqual(groups.locator('h2.h5').all_text_contents(), names[1:])
                for i, name in enumerate(names[1:]):
                    summary = nav.locator('summary').nth(i)
                    summary.click()
                    details = nav.locator('details').nth(i)
                    expect(details).to_have_attribute('open', '')
                    self.assertEqual(
                        details.locator('.lab-submenu a').evaluate_all('(links)=>links.map(a=>a.href)'),
                        groups.nth(i).locator('a.card').evaluate_all('(links)=>links.map(a=>a.href)'))
                    self.assertEqual(nav.locator('details[open]').count(), 1)
                    self.assertTrue(details.locator('.lab-submenu').evaluate(
                        '(el)=>{const r=el.getBoundingClientRect();return r.left>=0 && r.right<=innerWidth}'))
                last = nav.locator('summary').last
                last.focus()
                page.keyboard.press('Escape')
                expect(nav.locator('details[open]')).to_have_count(0)
                expect(last).to_be_focused()
                exp = nav.locator('summary').nth(2)
                exp.focus()
                page.keyboard.press('Enter')
                expect(nav.locator('details[open]')).to_have_count(1)
                nav.get_by_role('link', name='Modelos comparativos').click()
                expect(page).to_have_url(self.base + 'experiments/compare.html#comparar')
                expect(nav.locator('a[href$="#comparar"]')).to_have_attribute('aria-current', 'page')
                nav.locator('summary').nth(2).click()
                nav.get_by_role('link', name='Catálogo de modelos').click()
                expect(page).to_have_url(self.base + 'experiments/compare.html#catalogo')
                expect(nav.locator('a[href$="#catalogo"]')).to_have_attribute('aria-current', 'page')
                nav.get_by_role('link', name='Inicio', exact=True).click()
                expect(page).to_have_url(self.base + 'index.html')

    def test_cryptography_roundtrip(self):
        page = self.open('cryptography/', mobile=True)
        status = page.locator('[data-el="status"]')
        expect(status).to_contain_text('Operación Planeta')
        expect(page.locator('[data-el="sizeImg"]')).to_contain_text('Saturno sintético')
        expect(page.locator('[data-el="changed"]')).to_have_text('Planeta')
        self.assertNotEqual(page.locator('[data-el="sourceImg"]').evaluate('(c)=>c.toDataURL()'), page.locator('[data-el="encryptedImg"]').evaluate('(c)=>c.toDataURL()'))
        expect(page.locator('[data-el="planet"]')).to_have_attribute('aria-pressed', 'true')
        for _ in range(3):
            page.get_by_role('button', name='Siguiente', exact=True).click()
        expect(page.locator('[data-el="explain"]')).to_contain_text('corrección por posición')
        expect(page.locator('[data-el="formula"]')).to_contain_text('objetivo')
        page.get_by_role('button', name='Desencriptar', exact=True).click()
        expect(page.locator('[data-el="recovered"]')).to_have_text('GALAXIA')
        expect(status).to_contain_text('0 bytes de texto y 0 valores RGB')
        page.get_by_role('button', name='Siguiente', exact=True).click()
        expect(page.locator('[data-el="stepTitle"]')).to_contain_text('Revertir')
        page.get_by_role('button', name='Modificación aleatoria').click()
        expect(page.locator('[data-el="planet"]')).to_have_attribute('aria-pressed', 'false')
        page.get_by_role('button', name='Desencriptar', exact=True).click()
        expect(status).to_contain_text('0 bytes de texto y 0 valores RGB')
        page.locator('[data-el="word"]').fill('Galaxia ñ 🌌')
        page.get_by_role('button', name='Desencriptar', exact=True).click()
        expect(page.locator('[data-el="recovered"]')).to_have_text('Galaxia ñ 🌌')
        page.get_by_role('button', name='Otra galaxia sintética').click()
        page.get_by_role('button', name='Desencriptar', exact=True).click()
        expect(status).to_contain_text('0 bytes de texto y 0 valores RGB')

    def test_related_repositories(self):
        for mobile in (False, True):
            with self.subTest(mobile=mobile):
                page = self.open('index.html', mobile)
                link = page.get_by_role('link', name='Repositorios y proyectos', exact=True)
                expect(link).to_have_count(1)
                expect(page.locator('footer').get_by_role('link', name='Repositorios y proyectos')).to_be_visible()
                expect(page.locator('.lab-submenu').get_by_role('link', name='Repositorios y proyectos')).to_have_count(0)
                link.click()
                expect(page).to_have_url(self.base + 'repositorios.html')
                expect(page.get_by_role('heading', name='Repositorios y proyectos')).to_be_visible()
                expect(page.locator('.repo-link')).to_have_count(16)
                expect(page.locator('.repo-link[href^="https://jiriartem.github.io/"]')).to_have_count(6)
                expect(page.locator('.repo-web')).to_have_count(9)
                expect(page.locator('.repo-code')).to_have_count(6)
                expect(page.get_by_role('link', name='Casio Live', exact=True)).to_have_attribute(
                    'href', 'https://jiriartem.github.io/MidiWebLab/casio-live.html')
                expect(page.get_by_role('link', name='Stidiek · Music Lyrics', exact=True)).to_have_attribute(
                    'href', 'https://jiriartem.github.io/Stidiek_Music_Lyrics/')
                expect(page.get_by_role('link', name='FacturaE · Archivo histórico', exact=True)).to_have_attribute(
                    'href', 'https://github.com/jiriartem/FacturaE')
                self.assertTrue(page.locator('main').evaluate('el => el.scrollWidth <= el.clientWidth + 1'))
                page.get_by_role('link', name='Volver a Galaxiaplanismo Lab').click()
                expect(page).to_have_url(self.base + 'index.html')

    def test_fermat_power_grouping(self):
        for mobile in (False, True):
            with self.subTest(mobile=mobile):
                page = self.open('fermat/', mobile)
                page.locator('#nextStep').click()
                page.locator('#nextStep').click()
                for exp, gap in ((2,0),(3,34),(4,288),(5,1858)):
                    expect(page.locator(f'.fringe-card[data-n="{exp}"]')).to_have_attribute('data-gap', str(gap))
                page.locator('.fringe-card[data-n="5"]').click()
                expect(page.locator('#powerN')).to_have_value('5')
                expect(page.locator('.fringe-card[data-n="5"]')).to_have_attribute('aria-pressed', 'true')
                for n in (2, 3, 4, 5, 6, 7, 9, 20):
                    page.locator('#powerN').evaluate(
                        '(el,n) => {el.value=n;el.dispatchEvent(new Event("input",{bubbles:true}))}', n)
                    target = page.locator('.power-shape').last
                    expect(target).to_have_attribute('data-base', '5')
                    expect(target).to_have_attribute('data-total', str(5**n))
                    expect(target).to_have_attribute('data-units', str(5**max(0,n-3)))
                    expect(page.locator('.power-shape')).to_have_count(3)
                    expect(page.locator(f'.fringe-card[data-n="{n}"]')).to_have_attribute(
                        'data-gap', str(5**n-3**n-4**n))
                    expect(page.locator(f'.fringe-card[data-n="{n}"]')).to_have_attribute('aria-pressed', 'true')
                    self.assertTrue(page.locator('main').evaluate('el => el.scrollWidth <= el.clientWidth + 1'))
                page.locator('#blueSide').evaluate(
                    'el => {el.value=6;el.dispatchEvent(new Event("input",{bubbles:true}))}')
                expect(page.locator('.power-shape').first).to_have_attribute('data-total', str(6**20))
                expect(page.locator('#powerGroupingNote')).to_contain_text('recuentos son exactos')
                page.locator('#powerN').evaluate(
                    'el => {el.value=3;el.dispatchEvent(new Event("input",{bubbles:true}))}')
                cube = page.locator('#cube345')
                expect(cube).to_have_attribute('tabindex', '0')
                before = cube.inner_html()
                cube.focus()
                page.keyboard.press('ArrowRight')
                self.assertNotEqual(cube.inner_html(), before)

    def test_fermat_valid_case(self):
        for mobile in (False, True):
            with self.subTest(mobile=mobile):
                page = self.open('fermat/', mobile)
                page.locator('#nextStep').click()
                page.locator('#smash').click()
                expect(page.locator('#squarePhrase')).to_have_text("why can't I be you")
                page.locator('#validCase').click()
                expect(page.locator('#squarePhrase')).to_have_text("you're simply elegant")
                page.locator('#nextStep').click()
                for n in (2, 3, 5, 10, 20):
                    page.locator('#powerN').evaluate(
                        '(el,n) => {el.value=n;el.dispatchEvent(new Event("input",{bubbles:true}))}', n)
                    if n > 2:
                        expect(page.locator('#cubePhrase')).to_have_text("why can't I be you")
                    page.locator('#smash').click()
                    expect(page.locator('#cubePhrase')).to_have_text("why can't I be you")
                    page.locator('#validCase').click()
                    expect(page.locator('#powerN')).to_have_value('2')
                    expect(page.locator('#cubePhrase')).to_have_text("you're simply elegant")
                    expect(page.locator('.fringe-card[data-n="2"]')).to_have_attribute('data-gap', '0')
                    expect(page.locator('.fringe-card[data-n="2"]')).to_have_attribute('aria-pressed', 'true')
                    expect(page.locator('#powerResult')).to_contain_text('Encaje exacto')
                    self.assertTrue(page.locator('main').evaluate('el => el.scrollWidth <= el.clientWidth + 1'))
                sides = [page.locator('#'+id).input_value() for id in ('blueSide','side')]
                page.locator('#powerN').evaluate(
                    'el => {el.value=20;el.dispatchEvent(new Event("input",{bubbles:true}))}')
                page.locator('#validCase').click()
                self.assertEqual(sides, [page.locator('#'+id).input_value() for id in ('blueSide','side')])
                expect(page.locator('#cubePhrase')).to_have_text("you're simply elegant")

    def test_fermat_advanced(self):
        for mobile in (False, True):
            with self.subTest(mobile=mobile):
                page = self.open('fermat/', mobile)
                for _ in range(3):
                    page.locator('#nextStep').click()
                expect(page.locator('#advLine')).to_be_visible()
                page.locator('#advPresets button[data-n="2"]').click()
                expect(page.locator('#advExact')).to_contain_text('Encaje entero exacto')
                expect(page.locator('#advSurface .lattice-hit')).to_have_count(2)
                expect(page.locator('#advSurface .lattice-hit[data-triple="3,4,5"]')).to_have_count(1)
                markers=page.locator('#advLine .line-marker')
                expect(markers).to_have_count(3)
                positions=markers.evaluate_all("(els)=>els.map(e=>({x:+e.getAttribute('cx'),y:e.getAttribute('cy'),r:e.getAttribute('r'),fill:e.getAttribute('fill')}))")
                self.assertEqual([p['x'] for p in positions], [126,160,194])
                self.assertEqual(len({p['y'] for p in positions}),1)
                page.locator('#advPresets button[data-n="3"]').click()
                expect(page.locator('#advExact')).to_contain_text('Sin encaje entero')
                expect(page.locator('#advSurface .lattice-hit')).to_have_count(0)
                updated=markers.evaluate_all("(els)=>els.map(e=>({x:+e.getAttribute('cx'),y:e.getAttribute('cy'),r:e.getAttribute('r'),fill:e.getAttribute('fill')}))")
                self.assertEqual(positions[:2],updated[:2])
                self.assertEqual({k:v for k,v in positions[2].items() if k!='x'},{k:v for k,v in updated[2].items() if k!='x'})
                self.assertTrue(160<updated[2]['x']<194)
                page.locator('#nextStep').click()
                expect(page.locator('#inverseRows tr')).to_have_count(3)
                page.locator('#nextStep').click()
                for selector, value in (('#modN', 7),('#modLimit',32),('#modK',6)):
                    page.locator(selector).evaluate('(el,v)=>{el.value=v;el.dispatchEvent(new Event("input",{bubbles:true}))}',value)
                expect(page.locator('#modSummary')).to_contain_text('0 supervivientes')
                page.locator('#nextStep').click()
                expect(page.locator('#normResult')).to_contain_text('incremento')
                self.assertTrue(page.locator('main').evaluate('el => el.scrollWidth <= el.clientWidth + 1'))

    def test_step_navigation(self):
        for mobile in (False, True):
            for url, final in (
                    ('research/observed-data.html', 4),
                    ('analysis/', 4),
                    ('demo/', 6),
                    ('fermat/', 7)):
                with self.subTest(mobile=mobile, url=url):
                    page = self.open(url, mobile)
                    nav = page.locator('.lab-step-nav').first
                    previous = nav.locator('.lab-step-prev')
                    next_step = nav.locator('.lab-step-next')
                    progress = nav.locator('.lab-step-progress')
                    expect(progress).to_contain_text('1 /')
                    expect(previous).to_be_disabled()
                    expect(next_step).to_be_enabled()
                    nav.scroll_into_view_if_needed()
                    self.assertTrue(nav.evaluate("""el => {
                        const [a,b]=el.querySelectorAll('button');
                        const ar=a.getBoundingClientRect(), br=b.getBoundingClientRect();
                        const r=el.getBoundingClientRect();
                        return ar.height>=44 && br.height>=44 &&
                            Math.abs(ar.width-br.width)<1 &&
                            r.left>=0 && r.right<=innerWidth+1 &&
                            ar.right<br.left &&
                            getComputedStyle(el).position==='sticky';
                    }"""))
                    next_step.click()
                    expect(progress).to_contain_text('2 /')
                    expect(previous).to_be_enabled()
                    previous.click()
                    expect(progress).to_contain_text('1 /')
                    expect(previous).to_be_disabled()
                    for i in range(2, final+1):
                        next_step.click()
                        expect(progress).to_contain_text(f'{i} /')
                    if url == 'demo/':
                        # The demo intentionally allows a new phenomenon after the last step.
                        expect(next_step).to_contain_text('Elegir otro fenómeno')
                        next_step.click()
                        expect(progress).to_contain_text('3 /')
                    else:
                        expect(next_step).to_be_disabled()

    def test_mission_step_navigation(self):
        page = self.open('pi/', mobile=True)
        page.locator('.lab-wizard-nav .lab-step-next').click()
        nav = page.get_by_role('navigation', name='Pantallas de la misión')
        progress = nav.locator('.lab-step-progress')
        expect(progress).to_have_text('1 / 6')
        expect(nav.locator('#missionPrev')).to_be_disabled()
        nav.locator('#missionNext').click()
        expect(progress).to_have_text('2 / 6')
        nav.locator('#missionPrev').click()
        expect(progress).to_have_text('1 / 6')

    def test_catalog_compare_reload_and_export(self):
        for mobile in (False, True):
            with self.subTest(mobile=mobile):
                page = self.open('experiments/compare.html', mobile)
                expect(page.locator('#count')).to_contain_text(f'{MODEL_COUNT} de {MODEL_COUNT}')
                page.locator('#query').fill('M026')
                expect(page.locator('#count')).to_contain_text(f'1 de {MODEL_COUNT}')
                page.locator('#compare').click()
                panels = page.locator('.twins .panel')
                expect(panels).to_have_count(2)
                first = panels.nth(0)
                first.locator('select').select_option('M026')
                expect(first.locator('.status')).to_contain_text('Simulación lista')
                with page.expect_download() as downloaded:
                    first.locator('.save').click()
                record = json.loads(downloaded.value.path().read_text())
                self.assertEqual(record['model'], 'M026')
                self.assertGreaterEqual(record['scale'], 1)
                self.assertRegex(record['version'], r'^\d+\.\d+\.\d+$')
                page.reload(wait_until='load')
                expect(page.locator('.twins .panel').nth(1).locator('.status')).to_contain_text('Simulación lista')

    def test_guided_demo(self):
        for mobile in (False, True):
            with self.subTest(mobile=mobile):
                page = self.open('demo/index.html', mobile)
                intro = page.locator('#demo-intro')
                expect(page.locator('#progress')).to_have_text('1 / 6')
                expect(intro).to_be_visible()
                expect(intro.locator('svg')).to_be_visible()
                expect(page.locator('.lab-intro-open')).to_have_count(0)
                expect(page.locator('#visual')).to_be_hidden()
                intro.locator('[data-play]').evaluate(
                    "el=>{if(el.textContent==='Pausar')el.click()}")
                intro.locator('[data-next]').click()
                expect(intro.locator('h3')).to_contain_text('Una fuente en movimiento')
                page.locator('#next').click()
                expect(page.locator('#progress')).to_have_text('2 / 6')
                expect(page.locator('#title')).to_have_text('Una imagen, varias historias')
                expect(intro).to_be_hidden()
                expect(page.locator('#visual')).to_be_visible()
                expect(page.locator('#modelName')).to_contain_text('M025')
                expect(page.locator('#param-grain')).to_have_value('0.65')
                self.assertEqual(page.locator('#raw').evaluate('c=>c.width'), 320)
                raw = page.locator('#raw')
                color = page.locator('#color')
                before = raw.evaluate('c=>c.toDataURL()')
                self.assertNotEqual(before, color.evaluate('c=>c.toDataURL()'))
                page.locator('#param-palette').evaluate(
                    "el=>{el.value=0;el.dispatchEvent(new Event('input',{bubbles:true}))}")
                self.assertEqual(before, raw.evaluate('c=>c.toDataURL()'))
                self.assertEqual(before, color.evaluate('c=>c.toDataURL()'))
                page.locator('#param-grain').evaluate(
                    "el=>{el.value=0;el.dispatchEvent(new Event('input',{bubbles:true}))}")
                self.assertNotEqual(before, raw.evaluate('c=>c.toDataURL()'))
                self.assertEqual(raw.evaluate('c=>c.toDataURL()'), color.evaluate('c=>c.toDataURL()'))
                page.locator('#back').click()
                expect(intro).to_be_visible()
                expect(intro.locator('h3')).to_contain_text('Del prisma a los anillos')
                for i in range(2,7):
                    page.locator('#next').click()
                    expect(page.locator('#progress')).to_have_text(f'{i} / 6')
                page.locator('#param-palette').evaluate(
                    "el=>{el.value=1;el.dispatchEvent(new Event('input',{bubbles:true}))}")
                with page.expect_download() as downloaded:
                    page.locator('#export').click()
                record = json.loads(downloaded.value.path().read_text())
                self.assertEqual(record['model'], 'M025')
                self.assertEqual(record['presentation']['palette'], 'nebula-v1')
                self.assertEqual(record['presentation']['resolution'], [320,320])
                self.assertEqual(record['presentation']['grain'], .65)

    def test_analyzer_observations(self):
        for mobile in (False, True):
            with self.subTest(mobile=mobile):
                page = self.open('analysis/', mobile)
                intro = page.locator('#observationIntro')
                gallery = page.locator('#lensGallery')
                expect(intro).to_be_visible()
                expect(gallery).not_to_have_attribute('open', '')
                visible_image = intro.locator('img').first
                visible_image.scroll_into_view_if_needed()
                visible_image.evaluate("img => img.decode()")
                self.assertGreater(visible_image.evaluate('img => img.naturalWidth'), 0)
                gallery.locator('summary').click()
                expect(gallery.locator('article')).to_have_count(3)
                for image in gallery.locator('img').all():
                    image.scroll_into_view_if_needed()
                    image.evaluate("img => img.decode()")
                    self.assertGreater(image.evaluate('img => img.naturalWidth'), 0)
                page.locator('#startTests').click()
                expect(page.locator('#pruebas')).to_be_visible()
                expect(intro).to_be_hidden()
                expect(page.locator('#wizardStep')).to_contain_text('2 / 4')
                page.locator('#wizardPrev').click()
                expect(gallery).to_have_attribute('open', '')
                page.goto(self.base + 'analysis/?source=M025')
                expect(page.locator('#pruebas')).to_be_visible()
                page.goto(self.base + 'analysis/#pruebas')
                expect(page.locator('#pruebas')).to_be_visible()

    def test_analyzer(self):
        page = self.open('analysis/index.html', mobile=True)
        page.locator('#startTests').click()
        page.locator('#sample').click()
        # Fix the seed so the check can be reproduced.
        page.locator('#syntheticSeed').fill('42')
        page.locator('#syntheticSeed').dispatch_event('change')
        page.locator('#wizardNext').click()
        page.locator('#count').select_option('8')
        page.locator('#run').click()
        expect(page.locator('#status')).to_contain_text('Búsqueda terminada', timeout=45000)
        expect(page.locator('#results .place')).to_have_count(MODEL_COUNT)
        with page.expect_download() as downloaded:
            page.get_by_role('button', name='Exportar JSON', exact=True).last.click()
        record = json.loads(downloaded.value.path().read_text())
        self.assertEqual(record['state'], 'done')
        self.assertEqual(len(record['results']), MODEL_COUNT)
        self.assertEqual(record['failures'], [])

    def test_observed_data_and_wizard(self):
        page = self.open('research/observed-data.html', mobile=True)
        expect(page.locator('#dataStatus')).to_contain_text('188 líneas')
        expect(page.locator('#strongCorrected')).not_to_have_text('—')
        page.locator('.lab-wizard-nav button').last.click()
        expect(page.locator('#solar-audit')).to_be_visible()
        before = page.locator('#weakBase').inner_text()
        page.locator('#fitSolar').click()
        self.assertNotEqual(before, page.locator('#weakAfter').inner_text())
        page.locator('#resetSolar').click()
        expect(page.locator('#weakAfter')).to_have_text(before)

    def test_laniakea_controls_and_mobile_canvas(self):
        for mobile in (False, True):
            with self.subTest(mobile=mobile):
                page = self.open('laniakea/', mobile)
                expect(page.locator('#render-status')).to_contain_text('Laniakea ·')
                nav = page.get_by_role('navigation', name='Navegación del laboratorio')
                expect(nav.locator('details[data-active] summary')).to_have_text('Investigación')
                nav.locator('details[data-active] summary').click()
                expect(nav.locator('details[open] .lab-submenu')).to_be_visible()
                page.keyboard.press('Escape')
                expect(nav.locator('details[open]')).to_have_count(0)
                page.locator('#play').evaluate('(button) => {if(button.textContent==="Pausa")button.click()}')
                expect(page.locator('#play')).to_have_text('Reproducir')
                page.locator('#seek').evaluate('(input)=>{input.value=30;input.dispatchEvent(new Event("input",{bubbles:true}))}')
                expect(page.locator('#time')).to_have_text('30 / 36 s')
                dimensions = page.locator('#sky').evaluate('(c)=>[c.width,c.height]')
                self.assertGreater(dimensions[0], 0)
                self.assertGreater(dimensions[1], 0)
                if mobile:
                    self.assertLessEqual(dimensions[0]*dimensions[1], 552000)
                page.locator('#seek').evaluate('(input)=>{input.value=36;input.dispatchEvent(new Event("input",{bubbles:true}))}')
                expect(page.locator('#play')).to_have_text('Repetir')
                page.locator('#play').click()
                expect(page.locator('#play')).to_have_text('Pausa')
                self.assertLess(float(page.locator('#seek').input_value()), 36)


if __name__ == '__main__':
    unittest.main(verbosity=2)
