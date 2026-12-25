import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import indexnow as m

U = m.BASE + '/'
A = U+'en/'
B = U+'fr/'


class Tests(unittest.TestCase):
    def test_initial(self):
        pages = m.snapshot()
        self.assertEqual(len(pages),135)
        for lang in ('fr','en'):
            self.assertEqual(sum(u.startswith(U+lang+'/') for u in pages),45)
        self.assertEqual(m.payload([A,A,B])['urlList'],[A,B])

    def test_scope(self):
        for bad in (U+'?a=1',U+'#x',U+'../a',U+'/bad','https://other.invalid/'):
            with self.assertRaises(ValueError):
                m.path_for(bad)
        html = f'<link rel="canonical" href="{A}">'.encode()
        self.assertTrue(m.inspect_page(A,html))
        self.assertFalse(m.inspect_page(B,html))
        self.assertFalse(m.inspect_page(A,html+html))
        self.assertFalse(m.inspect_page(A,html+b'<meta name="bingbot" content="NOINDEX,follow">'))
        self.assertTrue(m.blocked('noindex, nofollow'))

    def test_delta(self):
        self.assertEqual(m.changes({U:1,A:2},{A:3,B:2}),[U,A,B])
        self.assertEqual(m.changes({U:1},{U:1}),[])
        self.assertEqual(m.fingerprint(b'x'),m.fingerprint(b'x<script defer src="/kk-privacy.js" data-path="/"></script>'))

    def test_asset_scope(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(m,'DIST',Path(tmp)):
            d = Path(tmp)
            (d/'shared.css').write_text('@import "theme.css";')
            (d/'theme.css').write_text('body{background:url(img.webp)}')
            (d/'main.js').write_text("import './helper.js';")
            (d/'helper.js').write_text('export const name="A";')
            (d/'img.webp').write_bytes(b'original')
            (d/'kk-privacy.js').write_text('/* v1 */')
            html = b'<link href="/shared.css"><script src="/main.js"></script><script src="/kk-privacy.js"></script>'
            def pages():
                cache = {}
                return {U:m.page_hash(U,html,cache), A:m.page_hash(A,html,cache),
                        B:m.page_hash(B,b'<img srcset="/img.webp 2x">',cache)}
            for file,expected in [('helper.js',[U,A]),('theme.css',[U,A]),
                                  ('img.webp',[U,A,B]),('kk-privacy.js',[]),('unused.css',[])]:
                old = pages()
                with (d/file).open('ab') as stream:
                    stream.write(b' ')
                self.assertEqual(m.changes(old,pages()),expected)

    def test_stale_publication(self):
        data = m.path_for(U).read_bytes()
        current = {U:m.page_hash(U,data,{})}
        def fake(url):
            if url == m.BASE+m.FILE:
                return 200,m.KEY.encode(),''
            if url == m.BASE+'/sitemap.xml':
                return 200,(m.DIST/'sitemap.xml').read_bytes(),''
            return 200,b'old version',''
        with patch.object(m,'load',return_value=('',{})), patch.object(m,'get',fake), patch.object(m,'send') as send:
            with self.assertRaisesRegex(ValueError,'Live asset mismatch'):
                m.release(current)
            with self.assertRaisesRegex(ValueError,'Live mismatch'):
                m.verify(U,current)
            send.assert_not_called()

    def test_deleted(self):
        for code in (301,308,404,410):
            with patch.object(m,'get',return_value=(code,b'','')):
                m.verify(A,{})
        with patch.object(m,'get',return_value=(200,m.path_for(A).read_bytes(),'')):
            with self.assertRaises(ValueError):
                m.verify(A,{})

    def test_live_blocks(self):
        with patch.object(m,'load',return_value=('',{})), patch.object(m,'get',return_value=(404,b'','')), patch.object(m,'send') as send:
            with self.assertRaises(ValueError):
                m.release({A:'test'})
            send.assert_not_called()
        with patch.object(m,'get',return_value=(200,m.path_for(A).read_bytes(),'noindex')):
            with self.assertRaises(ValueError):
                m.verify(A,m.snapshot())

    def test_local_git_and_mock_post(self):
        pages = m.snapshot()
        dist = m.DIST.resolve()
        def fake(url):
            p = m.path_for(url) if url in pages else m.asset_file(m.unquote(m.urlsplit(url).path))
            return 200,p.read_bytes(),''
        with tempfile.TemporaryDirectory() as tmp, patch.object(m,'DIST',dist), patch.object(m,'get',fake), patch.object(m,'send',return_value=202) as send:
            old = os.getcwd()
            try:
                os.chdir(tmp)
                m.git('init','-q','-b','main')
                m.git('init','-q','--bare','remote.git')
                m.git('remote','add','origin',str(Path('remote.git').resolve()))
                m.git('config','user.name','Local test')
                m.git('config','user.email','test@example.invalid')
                m.release(pages)
                m.release(pages)
                send.assert_called_once_with(sorted(pages))
                sha, state = m.load()
                self.assertEqual(state['status'],202)
                del state['pages'][A]
                m.save(sha,state)
                send.side_effect = TimeoutError
                with self.assertRaises(TimeoutError):
                    m.release(pages)
                with self.assertRaises(ValueError):
                    m.release(pages)
                self.assertEqual(send.call_count,2)
                self.assertEqual(m.load()[1]['pending'],[A])
            finally:
                os.chdir(old)


if __name__ == '__main__':
    unittest.main(verbosity=2)
