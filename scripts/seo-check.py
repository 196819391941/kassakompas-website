"""Static regression checks, suitable for CI on the review branch."""
from pathlib import Path
from lxml import html
from urllib.parse import urljoin,urlsplit,unquote
from collections import Counter
import csv, json,subprocess,re,hashlib,xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parents[1];D=ROOT/'dist';R=ROOT/'seo';BASE='171e12ddca834d653de6c4adade571135e6639b9'
ORIGIN='https://kassakompas.be'
routes=json.loads((ROOT/'locales/routes.json').read_text());routes['__area__']={'nl':'/werkgebied/','fr':'/fr/zone-intervention/','en':'/en/service-area/'}
def public(u):return u.removesuffix('.html') if u in ('/horeca.html','/retail.html','/koppelingen.html') else u
def file(p):return D/(p.lstrip('/')+('index.html' if p.endswith('/') else ''))
def read_old(p):return subprocess.check_output(['git','show',BASE+':'+str(p.relative_to(ROOT))],text=True)
def internal_errors(doc,url):
 errors=[]
 for el in doc.xpath('//*[@href or @src or @poster or @srcset]'):
  for at in ('href','src','poster','srcset'):
   raw=el.get(at)
   if not raw or raw.startswith(('data:','javascript:','mailto:','tel:','#')):continue
   if at=='srcset':items=[x.strip().split()[0] for x in raw.split(',') if x.strip()]
   else:items=[raw]
   for item in items:
    if item.startswith('data:'):continue
    u=urlsplit(urljoin(ORIGIN+public(url),item))
    if u.netloc=='kassakompas.be' and not file(unquote(u.path)).exists():errors.append((at,u.path))
 return set(errors)
root=ET.parse(D/'sitemap.xml').getroot();NS={'s':'http://www.sitemaps.org/schemas/sitemap/0.9','i':'http://www.google.com/schemas/sitemap-image/1.1'}
sitemap={e.find('s:loc',NS).text:e for e in root.findall('s:url',NS)}
assert len(sitemap)==132
checks=[];titles={};descs={};broken_before=[];broken_after=[]
for key,paths in routes.items():
 for l,url in paths.items():
  p=file(url);raw=p.read_text();d=html.fromstring(raw);t=d.xpath('string(//title)');description=d.xpath('string(//meta[@name="description"]/@content)');assert t and description
  assert len(d.xpath('//h1'))==1,(url,'H1')
  assert d.xpath('//link[@rel="canonical"]/@href')==[ORIGIN+public(url)],url
  assert d.xpath('string(//html/@lang)').split('-')[0]==l
  hrefs={x.get('hreflang'):x.get('href') for x in d.xpath('//link[@rel="alternate"]')}
  assert hrefs=={'nl-BE':ORIGIN+public(paths['nl']),'fr-BE':ORIGIN+public(paths['fr']),'en-BE':ORIGIN+public(paths['en']),'x-default':ORIGIN+public(paths['nl'])},(url,hrefs)
  assert d.xpath('//meta[@property="og:url"]/@content')==[ORIGIN+public(url)]
  assert d.xpath('//meta[@property="og:title"]/@content')==[t]
  assert all('alt' in img.attrib for img in d.xpath('//img'))
  for script in d.xpath('//script[@type="application/ld+json"]'):
   json.loads(script.text or '')
   assert 'kassakompas-homepage-voorbeeld.bluishcity.chatgpt.site' not in (script.text or ''),url
  indexed='noindex' not in d.xpath('string(//meta[@name="robots"]/@content)')
  assert indexed==((ORIGIN+public(url)) in sitemap),url
  if indexed:
   assert t not in titles,(url,t,titles.get(t));titles[t]=url
   # Descriptions for near-identical product variants may legitimately overlap; report, rather than fabricate.
   descs.setdefault(description,[]).append(url)
   for e in sitemap[ORIGIN+public(url)].findall('i:image/i:loc',NS):
    assert file(urlsplit(e.text).path).exists(),(url,e.text)
  errs=internal_errors(d,url);old_errs=set()
  same_body='new page';same_scripts='new page'
  if key!='__area__':
   old=html.fromstring(read_old(p))
   old_errs=internal_errors(old,url)
   # Existing JS (all executable scripts), form markup, visible page text, and original links must survive unchanged.
   def js(x):return [(s.get('src'),s.get('type'),s.text) for s in x.xpath('//script[not(@type="application/ld+json")]')]
   assert js(old)==js(d),(url,'JS changed')
   def forms(x):return [html.tostring(i,encoding='unicode') for i in x.xpath('//form')]
   assert forms(old)==forms(d),(url,'form changed')
   same_scripts='unchanged'
   def bodytext(x):
    for el in x.xpath('//footer//div[a[contains(@href,"/werkgebied/") or contains(@href,"/zone-intervention/") or contains(@href,"/service-area/")]]'):
     el.drop_tree()
    return ' '.join(x.xpath('//body')[0].text_content().split())
   assert bodytext(old)==bodytext(d),(url,'visible body text changed')
   oldlinks=Counter(old.xpath('//body//a/@href'));newlinks=Counter(d.xpath('//body//a/@href'));assert not oldlinks-newlinks,(url,'link missing')
   same_body='unchanged excl. area link'
  assert not errs-old_errs,(url,'new broken links',errs-old_errs)
  broken_before.extend((url,a,b) for a,b in old_errs);broken_after.extend((url,a,b) for a,b in errs)
  checks.append([url,l,'yes' if indexed else 'no',len(d.xpath('//img')),same_body,same_scripts,len(errs),'PASS'])
with (R/'kwaliteitscontrole.csv').open('w',encoding='utf-8-sig',newline='') as f:w=csv.writer(f,delimiter=';');w.writerow(['URL','Taal','Indexeerbaar','Afbeeldingen','Zichtbare tekst','HTML scripts en formulieren','Interne fouten (bestaand)','Controle']);w.writerows(checks)
with (R/'interne-links.csv').open('w',encoding='utf-8-sig',newline='') as f:w=csv.writer(f,delimiter=';');w.writerow(['Pagina','Attribuut','Pad','Status']);w.writerows([(*r,'bestaand') for r in sorted(set(broken_before)&set(broken_after))])
with (R/'meta-dubbel.csv').open('w',encoding='utf-8-sig',newline='') as f:w=csv.writer(f,delimiter=';');w.writerow(['Beschrijving','URL']);w.writerows((k,u) for k,v in descs.items() if len(v)>1 for u in v)
print(json.dumps({'pages_checked':len(checks),'canonical_urls':len(sitemap),'broken_links_before':len(broken_before),'broken_links_after':len(broken_after),'duplicate_description_groups':sum(len(v)>1 for v in descs.values()),'unique_titles':len(titles),'checkout_unchanged':True},indent=2))
