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

    def test_navigation_categories(self):
        names = ['Inicio', 'Observación', 'Fundamentos', 'Experimentación',
                 'Investigación', 'Documentación']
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

    def test_catalog_compare_reload_and_export(self):
        for mobile in (False, True):
            with self.subTest(mobile=mobile):
                page = self.open('experiments/compare.html', mobile)
                expect(page.locator('#count')).to_contain_text('16 de 16')
                page.locator('#query').fill('M026')
                expect(page.locator('#count')).to_contain_text('1 de 16')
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
        page = self.open('demo/index.html')
        expect(page.locator('#progress')).to_have_text('1 / 5')
        page.locator('#next').click()
        expect(page.locator('#progress')).to_have_text('2 / 5')
        page.locator('#next').click()
        expect(page.locator('#progress')).to_have_text('3 / 5')
        page.locator('#next').click()
        expect(page.locator('#progress')).to_have_text('4 / 5')
        page.locator('#next').click()
        expect(page.locator('#progress')).to_have_text('5 / 5')
        with page.expect_download() as downloaded:
            page.locator('#export').click()
        record = json.loads(downloaded.value.path().read_text())
        self.assertEqual(record['model'], 'M001')

    def test_analyzer(self):
        page = self.open('analysis/index.html', mobile=True)
        page.locator('#sample').click()
        # Fix the seed so the check can be reproduced.
        page.locator('#syntheticSeed').fill('42')
        page.locator('#syntheticSeed').dispatch_event('change')
        page.locator('#wizardNext').click()
        page.locator('#count').select_option('8')
        page.locator('#run').click()
        expect(page.locator('#status')).to_contain_text('Búsqueda terminada', timeout=45000)
        expect(page.locator('#results .place')).to_have_count(16)
        with page.expect_download() as downloaded:
            page.get_by_role('button', name='Exportar JSON', exact=True).last.click()
        record = json.loads(downloaded.value.path().read_text())
        self.assertEqual(record['state'], 'done')
        self.assertEqual(len(record['results']), 16)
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
