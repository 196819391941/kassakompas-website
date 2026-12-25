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
        sitemap = m.ET.parse(m.DIST/'sitemap.xml')
        urls = {e.text.strip() for e in sitemap.findall('{*}url/{*}loc')}
        expected = {url for url in urls if m.inspect_page(url,m.path_for(url).read_bytes())}
        self.assertTrue(expected)
        self.assertEqual(set(pages),expected)
        self.assertEqual(m.payload(pages)['urlList'],sorted(expected))
        self.assertEqual(m.payload([A,A,B])['urlList'],[A,B])

    def test_changing_sitemap(self):
        # Exercise the release path with different counts in every language.
        with tempfile.TemporaryDirectory() as tmp, patch.object(m,'DIST',Path(tmp)):
            (m.DIST/m.FILE[1:]).write_text(m.KEY)
            state = {}
            def save(parent, value):
                state.clear()
                state.update(value)
                return 'checkpoint'
            def live(url):
                p = m.DIST/url.split('/')[-1] if url.endswith(('.xml','.txt')) else m.path_for(url)
                return (200,p.read_bytes(),'') if p.is_file() else (404,b'','')
            def publish(urls):
                nodes = ''.join(f'<url><loc>{u}</loc></url>' for u in urls)
                (m.DIST/'sitemap.xml').write_text(
                    f'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{nodes}</urlset>')
                for url in urls:
                    file = m.path_for(url)
                    file.parent.mkdir(parents=True,exist_ok=True)
                    file.write_text(f'<link rel="canonical" href="{url}">')
                m.release(m.snapshot())
            with patch.object(m,'load',lambda: ('checkpoint',dict(state))), patch.object(m,'save',save), \
                 patch.object(m,'get',live), patch.object(m,'send',return_value=200) as send:
                base = [U,A,B]
                publish(base)
                send.assert_called_once_with(sorted(base))
                added = [B+'nouveau/',A+'new/',A+'second/']
                publish(base+added+[added[0]])
                send.assert_called_with(sorted(added))
                m.path_for(added[0]).unlink()
                publish(base+added[1:])
                send.assert_called_with([added[0]])
                publish(base+added[1:])
                self.assertEqual(send.call_count,3)
                self.assertEqual(set(state['pages']),set(base+added[1:]))

    def test_automatic_activation(self):
        with patch.object(m,'send') as send, patch.object(m,'load',return_value=('',{})):
            with self.assertRaisesRegex(ValueError,'Missing confirmed'):
                m.release({U:'abc'},require_state=True)
            send.assert_not_called()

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
        current = m.snapshot()
        sample = next(iter(current))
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
                m.verify(sample,current)
            send.assert_not_called()

    def test_deleted(self):
        for code in (301,308,404,410):
            with patch.object(m,'get',return_value=(code,b'','')):
                m.verify(A,{})
        with patch.object(m,'get',return_value=(200,f'<link rel="canonical" href="{A}">'.encode(),'')):
            with self.assertRaises(ValueError):
                m.verify(A,{})

    def test_live_blocks(self):
        with patch.object(m,'load',return_value=('',{})), patch.object(m,'get',return_value=(404,b'','')), patch.object(m,'send') as send:
            with self.assertRaises(ValueError):
                m.release({A:'test'})
            send.assert_not_called()
        pages = m.snapshot()
        sample = next(iter(pages))
        with patch.object(m,'get',return_value=(200,m.path_for(sample).read_bytes(),'noindex')):
            with self.assertRaises(ValueError):
                m.verify(sample,pages)

    def test_local_git_and_mock_post(self):
        pages = m.snapshot()
        dist = m.DIST.resolve()
        def fake(url):
            if url == m.BASE+'/kk-measure':
                return 200,m.asset_file('/kk-measure.html').read_bytes(),''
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
                m.release(pages, require_state=True)
                send.assert_called_once_with(sorted(pages))
                sha, state = m.load()
                self.assertEqual(state['status'],202)
                retry = next(iter(pages))
                del state['pages'][retry]
                m.save(sha,state)
                send.side_effect = TimeoutError
                with self.assertRaises(TimeoutError):
                    m.release(pages)
                with self.assertRaises(ValueError):
                    m.release(pages)
                self.assertEqual(send.call_count,2)
                self.assertEqual(m.load()[1]['pending'],[retry])
            finally:
                os.chdir(old)


if __name__ == '__main__':
    unittest.main(verbosity=2)
