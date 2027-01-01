import os, tempfile, unittest
from pathlib import Path
from contextlib import closing
from unittest.mock import patch
from starlette.testclient import TestClient
from PIL import Image
import server as s

class ServerTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        root=Path(temp.name)
        settings=patch.multiple(s,DATA=root,DB=root/'test.db',SITE=root/'site',BASE='https://example.org')
        settings.start()
        self.addCleanup(settings.stop)
        s.SITE.mkdir()
        (s.SITE/'index.html').write_text('<h1>Test</h1>')
        (s.SITE/'extra.html').write_text('Extra')
        (s.SITE/'demo.inc').write_text('private')
        self.doc=root/'card.json'
        self.doc.write_text('{"name":"A & B","company":"<company>","website":"https://example.org","photo":"1.png","upi":"demo@upi","maps":"https://maps.example.org"}')
        Image.new('RGB',(30,30)).save(root/'1.png')
        s.init()
        self.web=TestClient(s.app)
        self.addCleanup(self.web.close)

    def test_index(self):
        self.assertEqual(self.web.get('/').status_code,200)
        self.assertIn('https://example.org/extra.html',self.web.get('/sitemap.xml').text)
        self.assertIn('Sitemap:',self.web.get('/robots.txt').text)
        for url in ['/test.db','/demo.inc','/backend/server.py','/admin','/p/none']:
            self.assertEqual(self.web.get(url).status_code,404)
        with patch.object(s,'BASE',''):
            self.assertIn('Disallow:',self.web.get('/robots.txt').text)
            self.assertEqual(self.web.get('/sitemap.xml').status_code,404)
            self.assertEqual(self.web.get('/').headers['X-Robots-Tag'],'noindex')

    def test_profile(self):
        self.assertIn('wa.me/918278072001',self.web.get('/p/sabdigital').text)
        s.publish('a',self.doc)
        with self.assertRaises(s.sqlite3.IntegrityError):
            s.publish('a',self.doc)
        r=self.web.get('/p/a')
        self.assertIn('A &amp; B',r.text)
        self.assertIn('upi://pay?',r.text)
        self.assertIn('&lt;company&gt;',r.text)
        self.assertIn("script-src 'none'",r.headers['Content-Security-Policy'])
        self.assertEqual(self.web.head('/p/a').status_code,200)
        self.assertEqual(self.web.post('/p/a').status_code,405)
        self.assertEqual(self.web.get('/p/a/photo.webp').headers['content-type'],'image/webp')
        self.assertIn('FN:A & B',self.web.get('/p/a.vcf').text)
        self.doc.write_text('{"name":"Alice","company":"Company"}')
        s.publish('a',self.doc,True)
        self.assertIn('Alice',self.web.get('/p/a').text)
        self.assertEqual(self.web.get('/p/a/photo.webp').status_code,404)
        with closing(s.connect()) as db,db:
            db.execute("UPDATE cards SET active=0 WHERE slug='a'")
        self.assertEqual(self.web.head('/p/a').status_code,404)
        self.assertEqual(self.web.get('/p/a.vcf').status_code,404)

    def test_validation(self):
        self.doc.write_text('{"name":"Alice","company":"Company","website":"invalid"}')
        with self.assertRaises(ValueError):
            s.publish('a',self.doc)

    def test_stats(self):
        with patch.dict(os.environ,SAB_ANALYTICS='1'):
            self.web.get('/p/sabdigital?test=1')
            self.web.head('/p/sabdigital')
            self.web.get('/missing')
            with closing(s.connect()) as db:
                self.assertEqual(db.execute('SELECT path,hits FROM views').fetchall(),[('/p/sabdigital',1)])
