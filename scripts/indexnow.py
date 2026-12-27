"""Offline preview by default. Only release workflows may submit a verified snapshot."""
import argparse
import hashlib
from functools import lru_cache
import json
import os
import re
import subprocess
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit, quote, unquote
from urllib.error import HTTPError
from urllib.request import build_opener, HTTPRedirectHandler, Request

HOST = 'kassakompas.be'
BASE = 'https://' + HOST
KEY = '8c58891c2ef940cdb9a549683ba17adb'
FILE = '/' + KEY + '.txt'
API = 'https://api.indexnow.org/indexnow'
REF = 'refs/heads/indexnow-state'
DIST = Path('dist')


class Direct(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def require(ok, message):
    if not ok:
        raise ValueError(message)


def path_for(url):
    require(url.startswith(BASE + '/'), url)
    path = url[len(BASE):]
    require(re.fullmatch(r'/(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_-]*', path), url)
    return DIST / (path[1:] + ('index.html' if path.endswith('/') else '.html'))


def blocked(value):
    return bool(re.search(r'\b(noindex|none)\b', value, re.I))


class Head(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canonicals = []
        self.denied = False

    def handle_starttag(self, tag, attrs):
        a = {k: v or '' for k, v in attrs}
        if tag == 'link' and 'canonical' in a.get('rel', '').lower().split():
            self.canonicals.append(a.get('href'))
        if tag == 'meta' and a.get('name', '').lower() in ('robots','bingbot','googlebot'):
            self.denied |= blocked(a.get('content', ''))


def inspect_page(url, data):
    head = Head()
    head.feed(data.decode('utf-8'))
    return not head.denied and head.canonicals == [url]


def fingerprint(data):
    # The independent GA4 rollout adds exactly this loader to all language pages.
    data = re.sub(rb'<script defer src="/kk-privacy.js" data-path="/[A-Za-z0-9._/-]*"></script>', b'', data)
    return hashlib.sha256(data).hexdigest()


# Follow literal same-origin dependencies, including CSS url()/imports, srcset,
# responsive images, module imports and images referenced by shared catalogues.
ASSET = re.compile(r"""(?:^|[\s"'(=\x60,])([^\s"'()<>\x60,]+?\.(?:css|m?js|webp|avif|png|jpe?g|gif|svg|ico))(?:[?#][^\s"'()<>\x60,]*)?(?=$|[\s"')<>\x60,])""", re.I)
TRACKING = {'/kk-privacy.js','/kk-exclusion.js'}


def asset_file(path):
    p = (DIST / path.lstrip('/')).resolve()
    require(p.is_relative_to(DIST.resolve()), 'Invalid asset path')
    return p


@lru_cache(maxsize=256)
def references(raw):
    return ASSET.findall(raw.decode('utf-8'))


def dependencies(url, data, cache):
    found = {}
    todo = [(url, data)]
    while todo:
        base, raw = todo.pop()
        for value in references(raw):
            if len(value) > 1024 or '${' in value:
                continue
            parsed = urlsplit(urljoin(base, value))
            if parsed.scheme != 'https' or parsed.netloc != HOST:
                continue
            path = unquote(parsed.path)
            if path in TRACKING or path in found or '..' in path.split('/'):
                continue
            if path not in cache:
                file = asset_file(path)
                if not file.is_file():
                    continue
                content = file.read_bytes()
                nested = content if file.suffix.lower() in ('.css','.js','.mjs') else None
                cache[path] = hashlib.sha256(content).hexdigest(), nested
            found[path], nested = cache[path]
            if nested:
                todo.append((BASE+quote(path), nested))
    return found


def page_hash(url, data, cache):
    assets = dependencies(url, data, cache)
    return hashlib.sha256(json.dumps([fingerprint(data), assets],sort_keys=True).encode()).hexdigest()


def live_matches(data, file):
    expected = file.read_bytes()
    if data == expected:
        return True
    # Sites may append a single per-request Cloudflare challenge to HTML.
    # Require the entire original document, including its closing tags.
    size = len(data) - len(expected)
    if file.suffix != '.html' or not 0 < size <= 4096:
        return False
    pos = expected.lower().rfind(b'</body>')
    if pos < 0:
        pos = len(expected)
    extra = data[pos:pos+size]
    return (extra.startswith(b'<script>(function(){function c(){var b=a.contentDocument') and
            extra.endswith(b'</script>') and extra.count(b'<script>') == 1 and
            extra.count(b'</script>') == 1 and b'window.__CF$cv$params' in extra and
            b'/cdn-cgi/challenge-platform/' in extra and
            data[:pos] + data[pos+size:] == expected)


def verify_asset(path):
    # Sites serves standalone HTML at its extensionless route (307 on .html).
    route = '/kk-measure' if path == '/kk-measure.html' else path
    status, data, _ = get(BASE+quote(route))
    require(status == 200 and live_matches(data, asset_file(path)), 'Live asset mismatch '+path)


def snapshot():
    require((DIST / FILE[1:]).read_bytes() == KEY.encode(), 'Wrong verification file')
    root = ET.parse(DIST / 'sitemap.xml').getroot()
    ns = '{http://www.sitemaps.org/schemas/sitemap/0.9}'
    require(root.tag == ns+'urlset', 'Expected urlset')
    urls = {node.findtext(ns+'loc', '').strip() for node in root.findall(ns+'url')}
    require(urls and len(urls) <= 10000, 'Invalid sitemap size')
    result, cache = {}, {}
    for url in sorted(urls):
        data = path_for(url).read_bytes()
        if inspect_page(url, data):
            result[url] = page_hash(url, data, cache)
    require(result, 'No indexable pages')
    return result


def changes(old, new):
    for url in old:
        path_for(url)
    return sorted(url for url in old.keys() | new.keys() if old.get(url) != new.get(url))


def payload(urls):
    return {'host': HOST, 'key': KEY, 'keyLocation': BASE+FILE, 'urlList': sorted(set(urls))}


def get(url):
    try:
        with build_opener(Direct).open(Request(url, headers={"Cache-Control":"no-cache"}), timeout=25) as response:
            return response.status, response.read(), ','.join(response.headers.get_all('X-Robots-Tag', []))
    except HTTPError as exc:
        if exc.code in (301, 308, 404, 410):
            return exc.code, b'', ''
        raise


def verify(url, current):
    status, data, robots = get(url)
    if url in current:
        require(status == 200 and not blocked(robots) and
                live_matches(data, path_for(url)), 'Live mismatch '+url)
    else:
        # A previously indexable page may now be gone, redirected or deindexed.
        require(status in (301,308,404,410) or (status == 200 and
                (blocked(robots) or not inspect_page(url, data))), 'Still indexable '+url)


def git(*args, data=None):
    return subprocess.check_output(['git', *args], input=data).decode().strip()


def load():
    remote = git('ls-remote','origin',REF)
    if not remote:
        return '', {}
    sha = remote.split()[0]
    git('fetch','--no-tags','origin',REF)
    return sha, json.loads(git('show',sha+':state.json'))


def save(parent, state):
    blob = git('hash-object','-w','--stdin',data=json.dumps(state,sort_keys=True).encode())
    tree = git('mktree',data=f'100644 blob {blob}\tstate.json\n'.encode())
    args = ['-p',parent] if parent else []
    sha = git('commit-tree',tree,*args,'-m','IndexNow publication checkpoint')
    git('push','origin',sha+':'+REF)
    return sha


def send(urls):
    request = Request(API, data=json.dumps(payload(urls)).encode(),
                      headers={'Content-Type':'application/json; charset=utf-8'})
    with build_opener(Direct).open(request, timeout=30) as response:
        return response.status


def release(current, require_state=False):
    parent, state = load()
    require(not state.get('pending'), 'Unconfirmed prior request. Reconcile before resuming.')
    if require_state:
        require(parent and state.get('status') in (200,202) and state.get('pages'),
                'Missing confirmed IndexNow state. No automatic first batch.')
    old = state.get('pages', {})
    urls = changes(old,current)
    if not urls:
        print('No changes')
        return
    require(len(urls) <= 10000, 'Split large batch before sending')
    require(get(BASE+FILE)[:2] == (200,KEY.encode()), 'Live key mismatch')
    require(get(BASE+'/sitemap.xml')[:2] == (200,(DIST/'sitemap.xml').read_bytes()), 'Live sitemap mismatch')
    assets = {}
    for url in urls:
        if url in current:
            dependencies(url, path_for(url).read_bytes(), assets)
    # Tracking stays out of page fingerprints but must be deployed with the release.
    for path in TRACKING | {'/kk-measure.html'}:
        if asset_file(path).is_file():
            assets[path] = None
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(verify_asset, sorted(assets)))
        list(pool.map(lambda u: verify(u,current), urls))
    # Persist before POST. An interrupted or ambiguous request must never auto-repeat.
    checkpoint = save(parent, {'pages':old,'pending':urls,'target':current})
    status = send(urls)
    require(status in (200,202), 'Unexpected IndexNow response')
    save(checkpoint, {'pages':current,'status':status})
    print('IndexNow',status,len(urls))


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--release',action='store_true')
    parser.add_argument('--require-state',action='store_true')
    args = parser.parse_args()
    pages = snapshot()
    if args.release:
        require(os.getenv('INDEXNOW_ENABLED') == 'true' and os.getenv('GITHUB_EVENT_NAME') == 'push'
                and os.getenv('GITHUB_REF','').startswith(('refs/heads/backup/','refs/heads/release/')),
                'Not an enabled release')
        release(pages, require_state=args.require_state)
    else:
        print(json.dumps(payload(pages),indent=2))
