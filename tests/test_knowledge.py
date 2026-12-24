"""Public knowledge index, attribution, and link consistency."""
import json
import re
import subprocess
import sys
import unittest
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://jiriartem.github.io/Galaxiaplanism-lab/"

class Tags(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.tags = []
        self.feed(path.read_text(encoding="utf-8"))
    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))

class KnowledgeTests(unittest.TestCase):
    def test_generated_files_current(self):
        subprocess.run([sys.executable, str(ROOT / "tools/build_knowledge.py"), "--check"],
                       cwd=ROOT, check=True)

    def test_index_and_citations(self):
        data = json.loads((ROOT / "knowledge/index.json").read_text(encoding="utf-8"))
        catalog = json.loads((ROOT / "catalog/models.json").read_text(encoding="utf-8"))
        self.assertEqual([(x["id"], x["version"], x["validation"]) for x in data["models"]],
                         [(x["id"], x["version"], x["validation"]) for x in catalog])
        ids = [a["id"] for _, a in Tags(ROOT / "knowledge/index.html").tags if "id" in a]
        self.assertEqual(len(ids), len(set(ids)))
        for model in data["models"]:
            self.assertIn(model["id"], ids)
            self.assertEqual(model["citation_url"], BASE + "knowledge/#" + model["id"])
            self.assertTrue((ROOT / model["module"]).is_file())
        for section in data["sections"]:
            self.assertIn(section["id"], ids)
            self.assertTrue(section["reference"])
            self.assertTrue(section["summary"])

    def test_public_urls_and_metadata(self):
        data = json.loads((ROOT / "knowledge/index.json").read_text(encoding="utf-8"))
        sitemap = ET.parse(ROOT / "sitemap.xml")
        urls = [e.text for e in sitemap.findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
        self.assertEqual(len(urls), len(set(urls)))
        for url in urls + [s["url"] for s in data["sections"] if s["url"].startswith(BASE)]:
            with self.subTest(url=url):
                self.assertTrue(url.startswith(BASE))
                self.assertNotIn("_drafts", url)
                rel = urlsplit(url[len(BASE):])
                path = ROOT / (rel.path + "index.html" if not rel.path or rel.path.endswith("/") else rel.path)
                self.assertTrue(path.is_file())
                tags = Tags(path).tags
                self.assertEqual([a["href"] for t,a in tags if t == "link" and a.get("rel") == "canonical"],
                                 [url.split("#")[0]])
                descriptions = [a["content"] for t, a in tags if t == "meta" and a.get("name") == "description" and a.get("content")]
                self.assertEqual(len(descriptions), 1)
                self.assertEqual([a["content"] for t, a in tags if t == "meta" and a.get("property") == "og:description"], descriptions)
                schema = re.search(r'<script type="application/ld\+json">(.*?)</script>', path.read_text(encoding="utf-8"), re.S)
                self.assertIsNotNone(schema)
                self.assertEqual(json.loads(schema.group(1))["description"], descriptions[0])
                if rel.fragment:
                    self.assertTrue(any(a.get("id") == rel.fragment for _,a in tags))
        for path in ("llms.txt", "sitemap.xml", "knowledge/index.json", "knowledge/index.txt", "knowledge/index.html"):
            content = (ROOT / path).read_text(encoding="utf-8")
            self.assertIn("directional-balance.html", content)
            self.assertNotIn("_drafts", content)

    def test_bibliography_access(self):
        path = ROOT / "research/bibliography.html"
        tags = Tags(path).tags
        links = {a["href"] for t, a in tags if t == "a" and "href" in a}
        catalog = json.loads((ROOT / "catalog/bibliography.json").read_text(encoding="utf-8"))
        self.assertTrue(all(r["url"] in links for r in catalog))
        self.assertTrue(all(any(a.get("id") == r["id"] for _, a in tags) for r in catalog))
        data = json.loads((ROOT / "knowledge/index.json").read_text(encoding="utf-8"))
        self.assertEqual(data["references"]["bibliography"], BASE + "research/bibliography.html")
        self.assertTrue(any(x["url"] == data["references"]["bibliography"] for x in data["sections"]))

    def test_home_and_navigation_reference_portal(self):
        home = (ROOT / "index.html").read_text(encoding="utf-8")
        js = (ROOT / "lib/navigation.js").read_text(encoding="utf-8")
        groups = json.loads(js.split("const groups = ", 1)[1].split(";\n  const menu", 1)[0])
        hrefs = re.findall(r'<a href="([^"]+)" class="card', home)
        self.assertEqual(hrefs, [i["url"] for group in groups for i in group["items"]])
        self.assertIn("knowledge/", hrefs)
        self.assertIn("knowledge/", [i["url"] for i in groups[-1]["items"]])

    def test_related_repositories_footer_only(self):
        home = (ROOT / "index.html").read_text(encoding="utf-8")
        footer = re.search(r"<footer>.*?</footer>", home, re.S).group()
        self.assertEqual(home.count('href="repositorios.html"'), 1)
        self.assertIn('href="repositorios.html"', footer)
        self.assertNotIn("repositorios.html", (ROOT / "lib/navigation.js").read_text(encoding="utf-8"))
        page = Tags(ROOT / "repositorios.html").tags
        links = [a["href"] for t, a in page if t == "a" and a.get("class") == "repo-link"]
        self.assertEqual(len(links), 12)
        self.assertEqual(len(set(links)), 12)
        published = {
            "https://jiriartem.github.io/html/bresenham.html",
            "https://jiriartem.github.io/FermatEvenOdds/",
            "https://jiriartem.github.io/MidiToZoomMs/",
        }
        self.assertEqual({x for x in links if x.startswith("https://jiriartem.github.io/")}, published)
        self.assertTrue(all(x.startswith("https://github.com/jiriartem/") for x in links if x not in published))
        code = {a["href"] for t, a in page if t == "a" and a.get("class") == "repo-code"}
        self.assertEqual(code, {"https://github.com/jiriartem/html",
                                "https://github.com/jiriartem/FermatEvenOdds",
                                "https://github.com/jiriartem/MidiToZoomMs"})
        additional_pages = {a["href"] for t, a in page if t == "a" and a.get("class") == "repo-web"}
        self.assertEqual(additional_pages, {
            "https://jiriartem.github.io/html/Transformada%20de%20Fourier/Fourier.html",
            "https://jiriartem.github.io/MidiToZoomMs/casio.html",
            "https://jiriartem.github.io/MidiToZoomMs/casio-live.html",
            "https://jiriartem.github.io/MidiToZoomMs/casio-evolve.html",
        })
        self.assertTrue(any(t == "a" and a.get("href") == "index.html" for t, a in page))
        self.assertTrue(any(t == "link" and a.get("href") == BASE + "repositorios.html" for t, a in page))

if __name__ == "__main__":
    unittest.main()
