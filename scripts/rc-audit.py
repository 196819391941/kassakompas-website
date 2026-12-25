"""Read-only production regression audit. Run from repository root with lxml."""
import json,re,sys
from collections import Counter
from pathlib import Path
from urllib.parse import urlsplit,unquote,urljoin
from lxml import html
import indexnow as m
baseline=Path(sys.argv[1])/'dist'
pages=m.snapshot()
errors=Counter()
meta=Counter()
titles=Counter()
descriptions=Counter()
links={}
for p in baseline.rglob('*'):
    if not p.is_file(): continue
    dest=Path('dist')/p.relative_to(baseline)
    if p.suffix=='.html':
        raw=dest.read_bytes()
        assert raw.count(b'src="/kk-privacy.js"')==1
        assert m.fingerprint(raw)==m.fingerprint(p.read_bytes()),p
    elif p.relative_to(baseline).as_posix()!='contact/submit.js':
        assert dest.read_bytes()==p.read_bytes(),p
for url in pages:
    doc=html.fromstring(m.path_for(url).read_bytes().decode())
    lang=url.split('/')[3]
    lang=lang if lang in ('fr','en') else 'nl'
    meta[lang]+=1
    title=doc.xpath('string(//title)')
    desc=doc.xpath('string(//meta[@name="description"]/@content)')
    titles[title]+=1
    descriptions[desc]+=1
    for check,ok in {
        'title':title,'desc':desc,'h1':len(doc.xpath('//h1'))==1,
        'lang':doc.get('lang','').split('-')[0]==lang,
        'og:url':doc.xpath('//meta[@property="og:url"]/@content')==[url],
        'og:title':doc.xpath('//meta[@property="og:title"]/@content')==[title],
        'alt':not doc.xpath('//img[not(@alt)]'),
    }.items():
        if not ok: errors[check]+=1
    links[url]={n.get('hreflang'):n.get('href') for n in doc.xpath('//link[@rel="alternate"]')}
    for node in doc.xpath('//script[@type="application/ld+json"]'):
        json.loads(node.text)
        meta['JSON-LD']+=1
    for value in doc.xpath('//a/@href|//img/@src|//script/@src|//link/@href|//@poster'):
        u=urlsplit(urljoin(url,value))
        if u.netloc!=m.HOST: continue
        path=unquote(u.path)
        if not (Path('dist')/path[1:]).exists() and m.BASE+path not in pages:
            errors['local links']+=1
for url,group in links.items():
    if len(group)!=4 or not all(links.get(v)==group for v in group.values()):errors['hreflang']+=1
for node in m.ET.parse('dist/sitemap.xml').iter('{http://www.google.com/schemas/sitemap-image/1.1}loc'):
    assert (Path('dist')/unquote(urlsplit(node.text).path)[1:]).is_file()
    meta['sitemap images']+=1
print(meta,errors,len(titles),len(descriptions))
assert not errors and len(titles)==len(descriptions)==len(pages)
assert (baseline.parent/'seo/geo.json').read_bytes()==Path('seo/geo.json').read_bytes()
print('GEO configuration unchanged')
