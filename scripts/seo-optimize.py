"""Non-destructive SEO pass over the existing published, multilingual static build.
Run after build-i18n.py. No order/payment code, prices, or assets are edited in place.
"""
from pathlib import Path
from html import escape
from lxml import html
from urllib.parse import urlsplit,urljoin,unquote,quote
import base64,csv,hashlib,json,re,unicodedata,xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parents[1]; D=ROOT/'dist'; REPORT=ROOT/'seo'; REPORT.mkdir(exist_ok=True)
ORIGIN='https://kassakompas.be'; ROUTES=json.loads((ROOT/'locales/routes.json').read_text())
GEO=json.loads((REPORT/'geo.json').read_text())
assert len(GEO['allow'])==43 and len(GEO['exclude'])==6 and not set(GEO['allow'])&set(GEO['exclude'])
REGION={'nl':'werkgebied','fr':'zone-intervention','en':'service-area'}
REGION_LABEL={'nl':'Werkgebied','fr':'Zone d’intervention','en':'Service area'}
LANG={'nl':'nl-BE','fr':'fr-BE','en':'en-BE'}
LOCALE={'nl':'nl_BE','fr':'fr_BE','en':'en_GB'}
REGION_PATH={k:('/' if k=='nl' else '/'+k+'/')+v+'/' for k,v in REGION.items()}
ALL={'__area__':REGION_PATH,**ROUTES}
OLD_HOST='https://kassakompas-homepage-voorbeeld.bluishcity.chatgpt.site'
def public(u):return u.removesuffix('.html') if u in ('/horeca.html','/retail.html','/koppelingen.html') else u
def page_file(u):return D/(u.lstrip('/')+('index.html' if u.endswith('/') else ''))
def desc(d):return d.xpath('string(//meta[@name="description"]/@content)')
def attr(raw,name,value):
 pattern=r'(\s'+re.escape(name)+r'\s*=\s*)(["\']).*?\2'
 if re.search(pattern,raw,re.S|re.I):return re.sub(pattern,lambda m:m.group(1)+'"'+escape(str(value),quote=True)+'"',raw,count=1,flags=re.S|re.I)
 return re.sub(r'\s*/?>$',lambda m:' '+name+'="'+escape(str(value),quote=True)+'"'+m.group(),raw,count=1)
def slug(s):
 return re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower()).strip('-')[:72].rstrip('-')
def local_ref(src,url):
 if not src or src.startswith(('data:','javascript:','#')):return None
 absurl=urljoin(ORIGIN+url,src);u=urlsplit(absurl)
 if u.netloc!='kassakompas.be':return None
 p=D/unquote(u.path).lstrip('/')
 return (absurl,p) if p.is_file() else None
def row(p,lang,url,text):
 d=html.fromstring(text); imgs=d.xpath('//img');return [p,lang,url,d.xpath('string(//title)'),desc(d),len(d.xpath('//h1')),len(d.xpath('//link[@rel="canonical"]')),len(d.xpath('//link[@rel="alternate"]')),len(d.xpath('//meta[@property="og:title"]')),len(d.xpath('//script[@type="application/ld+json"]')),len(imgs),sum('alt' not in x.attrib for x in imgs),sum(x.get('src','').startswith('data:') for x in imgs),d.xpath('string(//meta[@name="robots"]/@content)')]
def csvfile(name,header,rows):
 with (REPORT/name).open('w',encoding='utf-8-sig',newline='') as f:w=csv.writer(f,delimiter=';');w.writerow(header);w.writerows(rows)
HEADER=['Bestand','Taal','URL','Titel','Beschrijving','H1','Canonical','Hreflang','OG','JSON-LD','Beelden','ALT ontbreekt','Data URI','Robots']
before=[];after=[];image_rows=[];image_map={};source_rows=[];indexurls={}
for k,paths in ROUTES.items():
 for lang,url in paths.items():
  p=page_file(url);before.append(row(str(p.relative_to(D)),lang,url,p.read_text()))
# The source NL alt text identifies a shared inline picture. Do not duplicate per language.
data_names={}
for k,paths in ROUTES.items():
 d=html.fromstring(page_file(paths['nl']).read_text())
 for img in d.xpath('//img'):
  s=img.get('src','');a=img.get('alt','').strip()
  if s.startswith('data:image/') and a:data_names.setdefault(s,a)
for s,a in data_names.items():
 match=re.fullmatch(r'data:image/(webp|png|jpeg|jpg|gif);base64,(.+)',s,re.S)
 if not match:continue
 b=base64.b64decode(match.group(2),validate=True); ext=match.group(1).replace('jpeg','jpg')
 name=(slug(a) or 'kassasysteem')+'-'+hashlib.sha256(b).hexdigest()[:10]+'.'+ext
 p=D/'assets'/'seo'/name;p.parent.mkdir(exist_ok=True,parents=True)
 if p.exists():assert p.read_bytes()==b
 else:p.write_bytes(b)
 image_map[s]='/assets/seo/'+name
# Local service-area text is explicitly limited by the source map, not national targeting.
copy={
'nl':{'title':'Kassasystemen in 43 gemeenten | Werkgebied KassaKompas','desc':'KassaKompas richt zijn lokale dienstverlening op 43 gemeenten in Oost-Vlaanderen en Antwerpen. Bekijk het werkgebied voor advies over horeca- en retailkassa’s.','h':'Kassasystemen in jouw regio','intro':'KassaKompas richt zich momenteel op ondernemers in deze 43 gemeenten. Zoek je een kassasysteem voor je restaurant, frituur, café of winkel? Bespreek de aankoop- en huurmogelijkheden, installatie en ondersteuning voor jouw zaak.','ev':'Oost-Vlaanderen','ant':'Antwerpen','note':'Twijfel je of jouw adres binnen het commerciële werkgebied ligt? Neem contact op; we bekijken je situatie.','home':'Home','horeca':'Horeca','retail':'Retail','ct':'Vraag persoonlijk advies','purchase':'Kassasysteem huren of kopen','faq':'Veelgestelde vragen','q':'Levert KassaKompas in mijn gemeente?','a':'Bekijk de lijst hieronder. Neem contact op met KassaKompas om de dienstverlening voor jouw specifieke adres te bevestigen.'},
'fr':{'title':'Systèmes de caisse dans 43 communes | Zone KassaKompas','desc':'KassaKompas cible 43 communes en Flandre-Orientale et dans la province d’Anvers. Découvrez sa zone d’intervention pour les commerces et l’horeca.','h':'Systèmes de caisse dans votre région','intro':'KassaKompas concentre actuellement son activité commerciale dans ces 43 communes. Vous cherchez une caisse pour votre restaurant, friterie, café ou magasin ? Parlons des options d’achat et de location, d’installation et d’assistance.','ev':'Flandre-Orientale','ant':'Province d’Anvers','note':'Vous ne savez pas si votre adresse se situe dans notre zone commerciale ? Contactez-nous pour en discuter.','home':'Accueil','horeca':'Horeca','retail':'Commerce','ct':'Demandez un conseil personnalisé','purchase':'Acheter ou louer un système de caisse','faq':'Questions fréquentes','q':'KassaKompas intervient-il dans ma commune ?','a':'Consultez la liste ci-dessous. Contactez KassaKompas pour confirmer les services disponibles à votre adresse.'},
'en':{'title':'POS systems in 43 municipalities | KassaKompas service area','desc':'KassaKompas focuses its local commercial services on 43 municipalities in East Flanders and Antwerp province. Find advice for hospitality and retail POS systems.','h':'POS systems in your area','intro':'KassaKompas currently focuses its commercial activity on these 43 municipalities. Looking for a POS system for a restaurant, chip shop, café or retail store? Discuss purchase and rental options, installation and support for your business.','ev':'East Flanders','ant':'Antwerp province','note':'Not sure whether your address is in our commercial service area? Contact us to discuss your situation.','home':'Home','horeca':'Hospitality','retail':'Retail','ct':'Request personal advice','purchase':'Rent or buy a POS system','faq':'Frequently asked questions','q':'Does KassaKompas serve my municipality?','a':'Check the list below. Contact KassaKompas to confirm service availability for your specific address.'}}
def org():
 return {'@type':'Organization','@id':ORIGIN+'/#organization','name':'KassaKompas','url':ORIGIN+'/','telephone':'+32472605758','email':'sales@kassakompas.com','areaServed':[{'@type':'AdministrativeArea','name':x} for x in GEO['allow']]}
def generate_area(lang):
 c=copy[lang];u=REGION_PATH[lang];links=' '.join('<a href="'+escape(REGION_PATH[l])+'" hreflang="'+LANG[l]+'" lang="'+l+'">'+l.upper()+'</a>' for l in LANG)
 def lis(names):return ''.join('<li>'+escape(x)+'</li>' for x in names)
 names=list(GEO['allow']); head=''.join('<link rel="alternate" hreflang="'+LANG[l]+'" href="'+ORIGIN+REGION_PATH[l]+'">' for l in LANG)+'<link rel="alternate" hreflang="x-default" href="'+ORIGIN+REGION_PATH['nl']+'">'
 f=page_file(u);f.parent.mkdir(parents=True,exist_ok=True)
 f.write_text(f'''<!doctype html><html lang="{LANG[lang]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{escape(c['title'])}</title><meta name="description" content="{escape(c['desc'],quote=True)}"><link rel="canonical" href="{ORIGIN+u}">{head}<style>
 :root{{--blue:#173e63;--line:#dce7ee;--bg:#f4f8fb}}*{{box-sizing:border-box}}body{{margin:0;color:#233b50;background:#fff;font:16px/1.65 system-ui,Arial,sans-serif}}header{{border-bottom:1px solid var(--line);background:#fff}}.wrap{{width:min(1120px,calc(100% - 40px));margin:auto}}nav{{display:flex;align-items:center;justify-content:space-between;padding:18px 0;gap:20px;flex-wrap:wrap}}.brand{{font-weight:750;color:var(--blue);font-size:25px;text-decoration:none}}.navlinks{{display:flex;gap:18px;flex-wrap:wrap}}a{{color:var(--blue)}}.hero{{background:var(--bg);padding:56px 0 42px}}h1{{font-size:clamp(32px,5vw,56px);line-height:1.13;letter-spacing:-.04em;margin:12px 0}}h2{{font-size:25px;color:var(--blue);margin-top:0}}.hero p{{max-width:760px}}.grid{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px;padding:34px 0}}.panel{{border:1px solid var(--line);padding:28px}}ul{{columns:2;list-style:none;padding:0}}li{{padding:6px 0;break-inside:avoid}}.cta{{display:inline-block;background:var(--blue);color:white;padding:13px 22px;text-decoration:none;font-weight:bold;border-radius:4px}}footer{{border-top:1px solid var(--line);padding:25px 0;margin-top:35px}}@media(max-width:700px){{.grid{{grid-template-columns:1fr}}ul{{columns:1}}.hero{{padding:30px 0}}}}
 </style></head><body><header><nav class="wrap"><a class="brand" href="{ROUTES['index.html'][lang]}">KassaKompas</a><div class="navlinks"><a href="{ROUTES['horeca.html'][lang]}">{escape(c['horeca'])}</a><a href="{ROUTES['retail.html'][lang]}">{escape(c['retail'])}</a>{links}</div></nav></header><main><section class="hero"><div class="wrap"><p>KassaKompas · {escape(REGION_LABEL[lang])}</p><h1>{escape(c['h'])}</h1><p>{escape(c['intro'])}</p><a class="cta" href="{ROUTES['contact/index.html'][lang]}">{escape(c['ct'])}</a></div></section><div class="wrap"><div class="grid"><section class="panel"><h2>{escape(c['ev'])} · 23</h2><ul>{lis(names[:23])}</ul></section><section class="panel"><h2>{escape(c['ant'])} · 20</h2><ul>{lis(names[23:])}</ul></section></div><section><h2>{escape(c['faq'])}</h2><h3>{escape(c['q'])}</h3><p>{escape(c['a'])}</p><p>{escape(c['note'])}</p><a href="{ROUTES['prijzen/index.html'][lang]}">{escape(c['purchase'])}</a></section></div></main><footer><div class="wrap"><a href="{ROUTES['index.html'][lang]}">{escape(c['home'])}</a> · <a href="{ROUTES['contact/index.html'][lang]}">{escape(c['ct'])}</a> · <a href="tel:+32472605758">+32 472 60 57 58</a> · <a href="mailto:sales@kassakompas.com">sales@kassakompas.com</a></div></footer></body></html>''',encoding='utf-8')
for l in LANG:generate_area(l)
def metadata(p,url,lang,key,raw):
 d=html.fromstring(raw); title=d.xpath('string(//title)').strip();description=desc(d).strip()
 # Adapt only generic country-wide metadata, not visible product details or prices.
 geography={'nl':(' in België',' in jouw regio'),'fr':(' en Belgique',' dans votre région'),'en':(' in Belgium',' in your area')}
 a,b=geography[lang]
 if key in ['index.html','horeca.html','retail.html','koppelingen.html']:
  title=title.replace(a,b);description=description.replace(a,b)
 if key=='index.html':
  title={'nl':'Kassasysteem huren of kopen | KassaKompas','fr':'Louer ou acheter un système de caisse | KassaKompas','en':'Rent or buy a POS system | KassaKompas'}[lang]
  description={'nl':'Kassasystemen kopen of huren voor horeca en retail in het Waasland, regio Antwerpen, Aalst en omgeving. Persoonlijk advies van KassaKompas.','fr':'Location et achat de systèmes de caisse pour horeca et commerce dans le Pays de Waes, la région d’Anvers et d’Alost. Conseils KassaKompas.','en':'Rent or buy hospitality and retail POS systems in the Waasland, Antwerp and Aalst areas. Personal advice from KassaKompas.'}[lang]
 if key=='shop/los-touchscreen/index.html':
  title={'nl':'DISH-instapkassa | KassaKompas','fr':'Caisse d’entrée de gamme DISH | KassaKompas','en':'DISH entry-level POS system | KassaKompas'}[lang]
 if key=='shop/touchscreen-klantendisplay/index.html':
  title={'nl':'DISH-tabletkassa op iPad | KassaKompas','fr':'Caisse DISH sur iPad | KassaKompas','en':'DISH iPad POS system | KassaKompas'}[lang]
  description={'nl':'DISH-tabletkassa voor € 995 eenmalig + € 69 per maand excl. btw. Inclusief installatie, instructies, staander met printer en geldlade. Tablet apart.','fr':'Caisse DISH à 995 € + 69 € par mois HTVA. Installation, formation, support avec imprimante et tiroir-caisse inclus. Tablette à acheter séparément.','en':'DISH tablet POS for €995 upfront + €69 per month excl. VAT. Includes installation, training, stand with printer and cash drawer. Buy the tablet separately.'}[lang]
 # Keep original price-specific titles for products and sector pages.
 raw=re.sub(r'<title\b[^>]*>.*?</title>',lambda m:'<title>'+escape(title)+'</title>',raw,count=1,flags=re.S|re.I)
 def upd_img(m):
  tag=m.group()
  try:i=html.fragment_fromstring(tag)
  except Exception:return tag
  src=i.get('src','');alt=i.get('alt','')
  if src in image_map:tag=attr(tag,'src',image_map[src])
  if not alt and key.startswith('shop/') and key not in ('shop/index.html','shop/afrekenen/index.html','shop/winkelmandje/index.html'):
   # These bundle components are informative on dedicated product detail pages.
   labels={
    '/assets/prijzen/android-kassa.png':('Touchscreen kassatoestel','Terminal de caisse tactile','Touchscreen POS terminal'),
    '/shop/assets/epson-bonprinter-scherp.webp':('Epson-bonprinter','Imprimante de tickets Epson','Epson receipt printer'),
    '/shop/assets/blackbox-illustratie.webp':('Illustratie van blackbox voor een kassasysteem','Illustration de la boîte noire pour caisse','Illustration of the POS black box'),
    '/shop/assets/geldlade-scherp.webp':('Automatische geldlade','Tiroir-caisse automatique','Automatic cash drawer'),
    '/shop/assets/barcodescanner-bundel.webp':('Barcodescanner voor de kassa','Lecteur de codes-barres pour caisse','POS barcode scanner'),
    '/shop/assets/kassakompas-softwaredoos.webp':('KassaKompas-kassasoftware','Logiciel de caisse KassaKompas','KassaKompas POS software')}
   if src in labels:tag=attr(tag,'alt',labels[src][list(LANG).index(lang)])
  if 'alt' not in i.attrib:tag=attr(tag,'alt','')
  # Existing meaningful descriptions and intentional decorative alts are preserved.
  return tag
 raw=re.sub(r'<img\b[^>]*>',upd_img,raw,flags=re.I|re.S)
 d=html.fromstring(raw);imgs=d.xpath('//img')
 # Use crawlable, meaningful local images; no speculative external permissions.
 chosen=[]; seen=set()
 for i in imgs:
  src=i.get('src','');a=i.get('alt','').strip();ref=local_ref(src,url)
  if ref and a and ref[0] not in seen:
   chosen.append(ref[0]);seen.add(ref[0])
  imurl=(ref[0] if ref else ('embedded-decorative' if src.startswith('data:') else src[:300]))
  image_rows.append([url,lang,imurl,a,('decoratief/naast tekst' if not a else 'beschrijvend'),ref[1].stat().st_size if ref else '', 'ja' if ref and a else 'nee'])
 if key.startswith('shop/') and key!='shop/index.html':
  preferred=next((x for x in chosen if '/assets/prijzen/android-kassa.png' in x),None)
  if preferred:chosen.remove(preferred);chosen.insert(0,preferred)
 oldrobots=d.xpath('string(//meta[@name="robots"]/@content)')
 noindex='noindex' in oldrobots.lower() or any(x in key for x in ['winkelmandje','afrekenen'])
 if not noindex:indexurls[public(url)]=chosen
 # All managed metadata is unique, self-canonical, and in the page language.
 managed={'description':description,'robots':'noindex,follow' if noindex else 'index,follow,max-image-preview:large','twitter:card':'summary_large_image' if chosen else 'summary','twitter:title':title,'twitter:description':description}
 if chosen:managed['twitter:image']=chosen[0]
 og={'og:title':title,'og:description':description,'og:type':'website','og:url':ORIGIN+public(url),'og:site_name':'KassaKompas','og:locale':LOCALE[lang]}
 if chosen:og['og:image']=chosen[0]
 def replace_meta(m):
  tag=m.group()
  try:i=html.fragment_fromstring(tag)
  except Exception:return tag
  n=i.get('name','').lower();prop=i.get('property','').lower()
  if n in managed or n=='keywords' or n.startswith('twitter:') or prop.startswith('og:'):return ''
  return tag
 raw=re.sub(r'<meta\b[^>]*>',replace_meta,raw,flags=re.I|re.S)
 add=''.join('<meta name="'+k+'" content="'+escape(v,quote=True)+'">\n' for k,v in managed.items())+''.join('<meta property="'+k+'" content="'+escape(v,quote=True)+'">\n' for k,v in og.items())
 for l in LANG:
  if l!=lang:add+='<meta property="og:locale:alternate" content="'+LOCALE[l]+'">\n'
 # Correct any stale pre-production URLs and localize the route of structured data.
 canonical=ORIGIN+public(url)
 def localized_schema_url(s):
  if not s.startswith((OLD_HOST,ORIGIN)):return s
  v=s.replace(OLD_HOST,ORIGIN,1);u=urlsplit(v);path=u.path
  for paths in ALL.values():
   if path in paths.values() or path in [public(x) for x in paths.values()]:return ORIGIN+public(paths[lang])+('#'+u.fragment if u.fragment else '')
  return v
 def walk(v):
  if isinstance(v,dict):
   o={k:walk(x) for k,x in v.items()}
   if o.get('@type')=='Organization':
    o.update(org())
   if 'inLanguage' in o:o['inLanguage']=LANG[lang]
   if o.get('@type')=='Product':
    o['url']=canonical
    if chosen:o['image']=chosen[0]
    # Retain exact product description, avoid unsupported own-brand assertion.
    if isinstance(o.get('brand'),dict) and o['brand'].get('name')=='KassaKompas':o.pop('brand')
   return o
  if isinstance(v,list):return [walk(x) for x in v]
  if isinstance(v,str):return localized_schema_url(v)
  return v
 def rewrite_ld(m):
  try:data=json.loads(m.group(2))
  except json.JSONDecodeError:return m.group()
  data=walk(data)
  return m.group(1)+json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')+m.group(3)
 raw=re.sub(r'(<script\b[^>]*type=["\']application/ld\+json["\'][^>]*>)(.*?)(</script>)',rewrite_ld,raw,flags=re.S|re.I)
 # Additional page graph identifies business and canonical page without creating offers or inventing reviews.
 raw=re.sub(r'<!--seo-graph-->.*?<!--/seo-graph-->','',raw,flags=re.S)
 data={'@context':'https://schema.org','@graph':[org(),{'@type':'WebSite','@id':ORIGIN+'/#website','url':ORIGIN+'/','name':'KassaKompas','publisher':{'@id':ORIGIN+'/#organization'}},{'@type':'WebPage','@id':canonical+'#seo-webpage','url':canonical,'name':title,'description':description,'inLanguage':LANG[lang],'isPartOf':{'@id':ORIGIN+'/#website'},'about':{'@id':ORIGIN+'/#organization'}}]}
 if key.startswith('shop/') and key not in ('shop/index.html','shop/afrekenen/index.html','shop/winkelmandje/index.html') and chosen:
  existing_kinds=[(n.text or '') for n in d.xpath('//script[@type="application/ld+json"]')]
  if not any(re.search(r'["@]type[" ]*:\s*"Product"',x) for x in existing_kinds):
   typ='Service' if any(x in key for x in ('licentie','installatie','huur-')) else 'Product'
   item={'@type':typ,'@id':canonical+'#product','name':d.xpath('string(//h1)').strip(),'description':description,'url':canonical,'image':chosen[0]}
   if typ=='Service':item['provider']={'@id':ORIGIN+'/#organization'}
   data['@graph'].append(item)
 if chosen:data['@graph'][2]['primaryImageOfPage']={'@type':'ImageObject','url':chosen[0]}
 if not noindex:add+='<!--seo-graph--><script type="application/ld+json">'+json.dumps(data,ensure_ascii=False,separators=(',',':'))+'</script><!--/seo-graph-->\n'
 def normalize_seo_link(m):
  tag=m.group()
  try:i=html.fragment_fromstring(tag)
  except Exception:return tag
  if i.get('rel') in ('canonical','alternate') and i.get('href','').startswith(ORIGIN):
   h=i.get('href');tag=attr(tag,'href',ORIGIN+public(h.removeprefix(ORIGIN)))
  return tag
 raw=re.sub(r'<link\b[^>]*>',normalize_seo_link,raw,flags=re.I|re.S)
 raw=re.sub(r'(<link\b[^>]*\bhreflang=["\'])en(["\'])',r'\g<1>en-BE\g<2>',raw,flags=re.I)
 raw=raw.replace('</head>',add+'</head>',1)
 # Avoid touching global navigation. Add a visible region reference in the existing footer.
 if key!='__area__' and not noindex:
  raw=re.sub(r'<!--seo-area-link-->.*?<!--/seo-area-link-->','',raw,flags=re.S)
  label={'nl':'Bekijk ons werkgebied (43 gemeenten)','fr':'Découvrez notre zone d’intervention (43 communes)','en':'View our service area (43 municipalities)'}[lang]
  raw=re.sub(r'</footer>',lambda m:'<!--seo-area-link--><div style="width:min(1180px,calc(100% - 40px));margin:12px auto 0;font-size:13px"><a href="'+REGION_PATH[lang]+'">'+escape(label)+'</a></div><!--/seo-area-link--></footer>',raw,count=1,flags=re.I)
 return raw
for k,paths in ALL.items():
 for lang,url in paths.items():
  p=page_file(url);new=metadata(p,url,lang,k,p.read_text());p.write_text(new)
  after.append(row(str(p.relative_to(D)),lang,public(url),new))
# Preserve non-production design experiment as non-indexable, do not list in sitemap.
for p in D.rglob('*.html'):
 if p not in {page_file(u) for routes in ALL.values() for u in routes.values()}:
  raw=p.read_text();raw=re.sub(r'<meta\b(?=[^>]*\bname=["\']robots["\'])[^>]*>','',raw,flags=re.I);p.write_text(raw.replace('</head>','<meta name="robots" content="noindex,nofollow"></head>',1))
NS='http://www.sitemaps.org/schemas/sitemap/0.9';IMG='http://www.google.com/schemas/sitemap-image/1.1';XHTML='http://www.w3.org/1999/xhtml'
ET.register_namespace('',NS);ET.register_namespace('image',IMG);ET.register_namespace('xhtml',XHTML)
root=ET.Element('{'+NS+'}urlset')
for key,paths in ALL.items():
 for l,url in paths.items():
  if public(url) not in indexurls:continue
  node=ET.SubElement(root,'{'+NS+'}url');ET.SubElement(node,'{'+NS+'}loc').text=ORIGIN+public(url)
  for a,other in paths.items():
   ET.SubElement(node,'{'+XHTML+'}link',{'rel':'alternate','hreflang':LANG[a],'href':ORIGIN+public(other)})
  ET.SubElement(node,'{'+XHTML+'}link',{'rel':'alternate','hreflang':'x-default','href':ORIGIN+public(paths['nl'])})
  for im in indexurls[public(url)]:
   node_im=ET.SubElement(node,'{'+IMG+'}image');ET.SubElement(node_im,'{'+IMG+'}loc').text=im
ET.indent(root);ET.ElementTree(root).write(D/'sitemap.xml',encoding='utf-8',xml_declaration=True)
# Existing wildcard allows public search crawlers. Training permissions unchanged.
csvfile('audit-voor.csv',HEADER,before);csvfile('audit-na.csv',HEADER,after);csvfile('SEO-matrix.csv',HEADER,after)
csvfile('afbeeldingen.csv',['Pagina','Taal','Afbeelding','ALT','Classificatie','Bytes (ongewijzigde kwaliteit)','In sitemap (kandidaat)'],image_rows)
print(json.dumps({'pages_before':len(before),'pages_after':len(after),'indexable':len(indexurls),'images':len(image_rows),'image_references':sum(map(len,indexurls.values())),'externalized':len(image_map),'externalized_bytes':sum(len(base64.b64decode(s.split(',',1)[1])) for s in image_map)},indent=2))
