"""Offline preview by default. Only release workflows may submit a verified snapshot."""
import argparse
import hashlib
import json
import os
import re
import subprocess
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path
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


def snapshot():
    require((DIST / FILE[1:]).read_bytes() == KEY.encode(), 'Wrong verification file')
    root = ET.parse(DIST / 'sitemap.xml').getroot()
    ns = '{http://www.sitemaps.org/schemas/sitemap/0.9}'
    require(root.tag == ns+'urlset', 'Expected urlset')
    urls = {node.findtext(ns+'loc', '').strip() for node in root.findall(ns+'url')}
    require(urls and len(urls) <= 10000, 'Invalid sitemap size')
    result = {}
    for url in sorted(urls):
        data = path_for(url).read_bytes()
        if inspect_page(url, data):
            result[url] = fingerprint(data)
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
        with build_opener(Direct).open(url, timeout=25) as response:
            return response.status, response.read(), ','.join(response.headers.get_all('X-Robots-Tag', []))
    except HTTPError as exc:
        if exc.code in (301, 308, 404, 410):
            return exc.code, b'', ''
        raise


def verify(url, current):
    status, data, robots = get(url)
    if url in current:
        require(status == 200 and not blocked(robots) and
                data == path_for(url).read_bytes() and fingerprint(data) == current[url], 'Live mismatch '+url)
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


def release(current):
    parent, state = load()
    require(not state.get('pending'), 'Unconfirmed prior request. Reconcile before resuming.')
    old = state.get('pages', {})
    urls = changes(old,current)
    if not urls:
        print('No changes')
        return
    require(len(urls) <= 10000, 'Split large batch before sending')
    require(get(BASE+FILE)[:2] == (200,KEY.encode()), 'Live key mismatch')
    require(get(BASE+'/sitemap.xml')[:2] == (200,(DIST/'sitemap.xml').read_bytes()), 'Live sitemap mismatch')
    with ThreadPoolExecutor(4) as pool:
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
    args = parser.parse_args()
    pages = snapshot()
    if args.release:
        require(os.getenv('INDEXNOW_ENABLED') == 'true' and os.getenv('GITHUB_EVENT_NAME') == 'push'
                and os.getenv('GITHUB_REF','').startswith(('refs/heads/backup/','refs/heads/release/')),
                'Not an enabled release')
        release(pages)
    else:
        print(json.dumps(payload(pages),indent=2))
