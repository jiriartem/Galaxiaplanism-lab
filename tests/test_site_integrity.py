"""Local links and static identifiers, without third-party dependencies."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import unittest

ROOT = Path(__file__).resolve().parents[1]
# Preserve the author's explicit decision: this draft is not part of Pages.
DRAFT = 'research/directional-balance.html'
DRAFT_ASSETS = {
    DRAFT, 'research/directional-balance.js', 'research/directional-balance.css',
    'research/_drafts'
}


class Document(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids, self.links = Counter(), []
        self.feed(path.read_text(encoding='utf-8'))

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if attrs.get('id'):
            self.ids[attrs['id']] += 1
        for key in ('href', 'src'):
            if attrs.get(key):
                self.links.append(attrs[key])


class SiteIntegrityTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.docs = {
            path: Document(path) for path in ROOT.rglob('*.html')
            if not any(part.startswith('.') or part in ('node_modules', 'test-results')
                       for part in path.relative_to(ROOT).parts)
        }

    def test_public_page_ids_unique(self):
        for path, doc in self.docs.items():
            if path.relative_to(ROOT).as_posix() != DRAFT:
                with self.subTest(page=path.relative_to(ROOT)):
                    self.assertFalse([key for key, n in doc.ids.items() if n > 1])

    def test_public_local_links_and_assets(self):
        for path, doc in self.docs.items():
            if path.relative_to(ROOT).as_posix() == DRAFT:
                continue
            for link in doc.links:
                url = urlsplit(link)
                if url.scheme or url.netloc:
                    continue
                target = path
                if url.path:
                    target = (path.parent / unquote(url.path)).resolve()
                    if url.path.startswith('/'):
                        # GitHub project Pages uses a repository-relative base.
                        target = (ROOT / unquote(url.path.lstrip('/'))).resolve()
                    if target.is_dir():
                        target = target / 'index.html'
                with self.subTest(page=path.relative_to(ROOT), link=link):
                    self.assertTrue(target.is_relative_to(ROOT))
                    self.assertTrue(target.is_file())
                    if target in self.docs and url.fragment:
                        self.assertIn(unquote(url.fragment), self.docs[target].ids)

    def test_draft_remains_hidden(self):
        config = (ROOT / '_config.yml').read_text(encoding='utf-8')
        for path in DRAFT_ASSETS:
            self.assertIn('  - ' + path + '\n', config + '\n')
        for path, doc in self.docs.items():
            if path.relative_to(ROOT).as_posix() == DRAFT:
                continue
            for link in doc.links:
                self.assertNotIn('directional-balance', link)
        self.assertNotIn('directional-balance.html',
                         (ROOT / 'lib/navigation.js').read_text(encoding='utf-8'))


if __name__ == '__main__':
    unittest.main()
