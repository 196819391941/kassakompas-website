"""Read-only checks on the deployable site. Run with Python and lxml."""
import json
from pathlib import Path
from decimal import Decimal
from urllib.parse import urljoin, urlsplit
from lxml import etree, html

root = Path(__file__).resolve().parents[1] / 'dist'
items = {x['id']: x for x in json.loads((root/'shop/catalogue.json').read_text())}
pages = etree.parse(str(root/'sitemap.xml')).getroot()
routes = {p.findtext('{*}loc'): {a.get('hreflang'): a.get('href') for a in p.findall('{*}link')} for p in pages}
assert len(routes) == len(pages)
titles, descriptions, products = set(), set(), set()
offers = 0
for url, langs in routes.items():
    path = root / urlsplit(url).path.lstrip('/')
    path = path/'index.html' if (path/'index.html').exists() else path.with_suffix('.html')
    doc = html.fromstring(path.read_text())
    x = doc.xpath
    lang = doc.get('lang')
    assert langs[lang] == url and all(routes[u] == langs for u in langs.values()), url
    assert {a.get('hreflang'):a.get('href') for a in x('//link[@hreflang]')} == langs, url
    assert x('//link[@rel="canonical"]/@href') == [url], url
    assert len(x('//h1')) == 1 and 'noindex' not in str(x('//meta[@name="robots"]/@content')).lower(), url
    for field, seen in [('//title/text()', titles), ('//meta[@name="description"]/@content', descriptions)]:
        vals = x(field)
        assert len(vals)==1 and vals[0].strip() and vals[0] not in seen, url
        seen.add(vals[0])
    for link in x('//a/@href'):
        assert urlsplit(urljoin(url,link)).path not in ['/retail.html','/horeca.html','/koppelingen.html'], url
    if x('//iframe'):
        assert x('//iframe/@id') == ['request-frame'] and 'HAPOS Essential' in doc.xpath('//body')[0].text_content(), url
    found = []
    for script in x('//script[@type="application/ld+json"]/text()'):
        d = json.loads(script)
        found.extend(a for a in d.get('@graph',[d]) if a.get('@type')=='Product')
    ids = x('//*[@id="product-form"]/@data-product')
    if not ids:
        assert not found, url
        continue
    pid = ids[0]
    if pid == 'installatie' and not found:
        continue
    assert len(found)==1, url
    products.add((pid,lang))
    obj = found[0]
    assert obj['url']==url and obj['name'] and (root/urlsplit(obj['image']).path.lstrip('/')).is_file(), url
    options = obj['offers']
    if isinstance(options,dict):
        options = [options]
    variants = items[pid]['variants']
    assert len(options)==len(variants), url
    for offer,v in zip(options,variants):
        expected = [(v[k],u) for k,u in [('once',None),('month','MON'),('year','ANN')] if v[k]]
        assert offer['url']==url and offer['@type']=='Offer' and offer['priceCurrency']=='EUR',url
        assert Decimal(offer['price'])*100==expected[0][0],url
        assert [(Decimal(a['price'])*100,a.get('unitCode')) for a in offer['priceSpecification']]==expected,url
        offers += 1
assert products == {(pid,lang) for pid in items if pid!='installatie' for lang in ['nl-BE','en-BE','fr-BE']}
print(len(routes),'pages,',len(products),'products,',offers,'offers')
