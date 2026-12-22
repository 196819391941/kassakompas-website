"""Generate KassaKompas B2B terms and add visible links without changing forms or shop workflow."""
from pathlib import Path
from html import escape
from lxml import html
import re, json, xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parents[1]
D=ROOT/'dist'
origin='https://kassakompas.be'
paths={'nl':'/algemene-voorwaarden/','fr':'/fr/conditions-generales/','en':'/en/terms-and-conditions/'}
labels={'nl':'Algemene voorwaarden','fr':'Conditions générales','en':'Terms and conditions'}
btw={'nl':'BTW-nummer','fr':'N° de TVA','en':'VAT number'}
b2b={'nl':'Uitsluitend professioneel (B2B)','fr':'Réservé aux professionnels (B2B)','en':'Business customers only (B2B)'}
titles={l:labels[l]+' B2B | KassaKompas' for l in paths}
desc={'nl':'Algemene B2B-voorwaarden van KassaKompas voor verkoop, verhuur, kassasoftware, installatie, garantie, onderhoud en support.',
'fr':'Conditions générales B2B de KassaKompas pour la vente, la location, les logiciels de caisse, l’installation, la garantie, la maintenance et l’assistance.',
'en':'KassaKompas B2B terms for sales, rental, POS software, installation, warranty, maintenance and support.'}
version={'nl':'Versie 22 december 2026 – revisie 7','fr':'Version du 22 décembre 2026 – révision 7','en':'Version of 22 December 2026 – revision 7'}
contents={'nl':'Inhoud','fr':'Sommaire','en':'Contents'}
printlabel={'nl':'Afdrukken / opslaan als PDF','fr':'Imprimer / enregistrer en PDF','en':'Print / save as PDF'}
contacts={l:(D/('' if l=='nl' else l)/'contact/index.html') for l in paths}
# Contact address is the address already published on the site; the contracting identity
# is the trade name with the unique enterprise number. Adjust if the KBO record differs.
identity=json.loads((ROOT/'legal/identity.json').read_text())
address=identity['address']
country={'nl':'België','fr':'Belgique','en':'Belgium'}
def localized_address(l):return address.replace('België',country[l])
holder=identity.get('holder','')
def legal_block(l):
 # Use the trade name in the shared footer. The proprietor remains identified in article 1.
 business=escape('KassaKompas · '+localized_address(l))
 return f'<!-- legal-identity --><div class="wrap kk-legal" style="width:min(1180px,calc(100% - 40px));margin:16px auto 0;padding:16px 0 8px;border-top:1px solid #aebdca;font-size:14px;line-height:1.55;display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center;justify-content:space-between"><div><strong>{business}</strong><br><strong>{btw[l]}:</strong> BE0861.944.176 · {b2b[l]}</div><a href="{paths[l]}" style="display:inline-flex;align-items:center;min-height:44px;padding:8px 14px;border:1px solid currentColor;border-radius:4px;font-weight:700;text-decoration:underline;text-underline-offset:3px">{labels[l]}</a></div><!-- /legal-identity -->'
def notice(l):
 return f'<!-- legal-notice --><div style="width:min(1180px,calc(100% - 40px));margin:14px auto;padding:10px 14px;border:1px solid #c9dbe8;border-left:3px solid #477da5;border-radius:4px;font-size:14px;line-height:1.6"><strong>{b2b[l]}.</strong> <a style="text-decoration:underline;font-weight:700;text-underline-offset:3px" href="{paths[l]}">{labels[l]}</a></div><!-- /legal-notice -->'
def marker_replace(raw, replacement):
 return re.sub(r'<!-- legal-identity -->.*?<!-- /legal-identity -->',lambda _:replacement,raw,flags=re.S)
for p in D.rglob('*.html'):
 if p in [D/(v.strip('/')+'/index.html') for v in paths.values()]: continue
 raw=p.read_text()
 l=html.fromstring(raw).get('lang').split('-')[0]
 assert l in paths and raw.count('<!-- legal-identity -->')==1,p
 new=marker_replace(raw,legal_block(l))
 if p.relative_to(D).as_posix() in ['contact/index.html','fr/contact/index.html','en/contact/index.html','prijzen/index.html','fr/tarifs/index.html','en/pricing/index.html','shop/index.html','fr/boutique/index.html','fr/shop/index.html','en/shop/index.html']:
  new=re.sub(r'<!-- legal-notice -->.*?<!-- /legal-notice -->','',new,flags=re.S)
  new=new.replace('</header>','</header>'+notice(l),1)
 if raw!=new:p.write_text(new)
for l,path in paths.items():
 text=(ROOT/f'legal/voorwaarden-{l}.txt').read_text().strip().splitlines()
 assert len(text)==34
 articles=list(zip(text[::2],text[1::2]))
 # Show confirmed operator and existing address rather than adding a brand-only legal entity.
 heading,para=articles[0]
 if holder:
  extra={'nl':f' Titularis: {holder}. Ondernemingsadres: {localized_address(l)}.','fr':f' Titulaire : {holder}. Adresse de l’établissement : {localized_address(l)}.','en':f' Proprietor: {holder}. Business address: {localized_address(l)}.'}[l]
 else:
  extra={'nl':f' Adres: {localized_address(l)}.','fr':f' Adresse : {localized_address(l)}.','en':f' Address: {localized_address(l)}.'}[l]
 articles[0]=(heading,para+extra)
 doc=html.parse(str(contacts[l]))
 header=doc.xpath('//header')[0]
 for a in header.xpath('//a[@aria-current="page"]'):a.attrib.pop('aria-current');a.set('class',a.get('class','').replace(' current',''))
 for a in header.xpath('.//nav[contains(@class,"language-switch")]/a'):
  a.set('href',paths[a.get('lang')])
 headerstr=html.tostring(header,encoding='unicode')
 footer=html.tostring(doc.xpath('//footer')[0],encoding='unicode')
 links='\n'.join(f'<link rel="alternate" hreflang="{k}-BE" href="{origin+v}">' for k,v in paths.items())+f'\n<link rel="alternate" hreflang="x-default" href="{origin+paths["nl"]}">'
 toc=''.join(f'<li><a href="#artikel-{i}">{escape(h.split(". ",1)[1])}</a></li>' for i,(h,_) in enumerate(articles,1))
 # Keep the new payment provisions easy to read, with a directly linkable mandate subsection.
 split_markers={
  'nl': ('Een gemotiveerde factuurbetwisting','Wanneer een afzonderlijk overeengekomen','Betaling via Europese domiciliëring (SEPA)','Domiciliëring (SEPA)'),
  'fr': ('Toute contestation motivée','En cas de manquement important à un échéancier','Le paiement par domiciliation européenne (SEPA)','Domiciliation (SEPA)'),
  'en': ('Any reasoned invoice dispute','If a separately agreed instalment plan','Payment by SEPA direct debit','Direct debit (SEPA)')
 }
 def legal_section(i,h,p):
  if i!=4:return f'<section id="artikel-{i}"><h2>{escape(h)}</h2><p>{escape(p)}</p></section>'
  a,b,c,label=split_markers[l]
  segments=[]
  for marker in (a,b,c):
   assert marker in p
   before,after=p.split(marker,1);segments.append(before.strip());p=marker+after
  return f'<section id="artikel-{i}"><h2>{escape(h)}</h2>'+''.join(f'<p>{escape(v)}</p>' for v in segments)+f'<h3 id="sepa-mandaat">{escape(label)}</h3><p>{escape(p)}</p></section>'
 sections=''.join(legal_section(i,h,p) for i,(h,p) in enumerate(articles,1))
 data=f'''<!doctype html>
<html lang="{l}-BE" translate="no"><head><meta name="google" content="notranslate"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{escape(titles[l])}</title>
<meta name="description" content="{escape(desc[l],quote=True)}"><link rel="canonical" href="{origin+path}">{links}
<meta property="og:type" content="website"><meta property="og:title" content="{escape(titles[l],quote=True)}"><meta property="og:description" content="{escape(desc[l],quote=True)}"><meta property="og:url" content="{origin+path}">
<link rel="stylesheet" href="/legal/voorwaarden.css"><link rel="stylesheet" href="/language-pilot.css">
</head><body>{headerstr}
<main class="legal-main" id="top"><div class="legal-title"><p class="legal-kicker">{b2b[l]}</p><h1>{labels[l]} B2B</h1><p>{version[l]} · KassaKompas · {btw[l]} BE0861.944.176</p><button class="print" type="button" onclick="window.print()">{printlabel[l]}</button></div>
<nav class="legal-toc" aria-label="{contents[l]}"><h2>{contents[l]}</h2><ol>{toc}</ol></nav>
<article>{sections}</article></main>
{footer}</body></html>'''
 out=D/(path.strip('/')+'/index.html');out.parent.mkdir(parents=True,exist_ok=True);out.write_text(data)
# Keep language mapping with site source and runtime.
for f in [ROOT/'locales/routes.json',D/'i18n-routes.json']:
 obj=json.loads(f.read_text());obj['algemene-voorwaarden/index.html']=paths;f.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
# Add all three canonical URLs and reciprocal alternates; preserve all previous sitemap entries.
f=D/'sitemap.xml';raw=f.read_text()
raw=re.sub(r'  <url>\n    <loc>https://kassakompas\.be/(?:algemene-voorwaarden/|fr/conditions-generales/|en/terms-and-conditions/)</loc>.*?  </url>\n','',raw,flags=re.S)
entries=''
for l,path in paths.items():
 entries+='  <url>\n    <loc>'+origin+path+'</loc>\n'
 for k,v in paths.items():entries+=f'    <xhtml:link rel="alternate" hreflang="{k}-BE" href="{origin+v}" />\n'
 entries+=f'    <xhtml:link rel="alternate" hreflang="x-default" href="{origin+paths["nl"]}" />\n  </url>\n'
f.write_text(raw.replace('</urlset>',entries+'</urlset>'))
