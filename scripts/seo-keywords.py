"""Rebase earlier verified keyword inventory onto the actual v123 routes."""
import json,csv,re,unicodedata
from pathlib import Path
from lxml import html
ROOT=Path(__file__).resolve().parents[1]; D=ROOT/'dist'; S=ROOT/'seo'; ORIGIN='https://kassakompas.be'
ROUTES=json.loads((ROOT/'locales/routes.json').read_text())
ROUTES['__area__']={'nl':'/werkgebied/','fr':'/fr/zone-intervention/','en':'/en/service-area/'}
def public(u):return u.removesuffix('.html') if u in ('/horeca.html','/retail.html','/koppelingen.html') else u
def norm(s):return unicodedata.normalize('NFKD',s.casefold()).encode('ascii','ignore').decode()
def read(p):
 with p.open(encoding='utf-8-sig',newline='') as f:r=csv.DictReader(f,delimiter=';');return r.fieldnames,list(r)
def write(p,fields,rows):
 with p.open('w',encoding='utf-8-sig',newline='') as f:w=csv.DictWriter(f,fieldnames=fields,delimiter=';');w.writeheader();w.writerows(rows)
def target(r):
 t=norm(r['Zoekwoord']); sector=r['Sector']; intent=r['Intentie']
 if sector=='Lokaal':return '__area__'
 patterns=[
 (r'blackbox|black box|geregistreerd|witte kassa|caisse blanche|sce 2|gks|registered pos','horeca/restaurants/index.html'),
 (r'restaurant|brasserie','horeca/restaurants/index.html'),
 (r'frituur|frituren|friterie|snack|fast.?food|takeaway|take.?away|chip shop|thuisbezorg|foodtruck|restauration rapide','horeca/fastfood/index.html'),
 (r'hotel','horeca/hotels/index.html'),(r'koffiebar|cafetaria|cafeteria|tearoom|coffee shop|salon de the','horeca/koffiebars/index.html'),
 (r'\bcafe\b|\bbar\b|club','horeca/bars-clubs/index.html'),
 (r'kleding|modezaak|vetement|fashion|clothing','retail/kleding/index.html'),
 (r'bakker|boulanger|bakery|bakeries|patisserie','retail/bakkerijen/index.html'),
 (r'slager|boucher|butcher|fishmonger','retail/slagerijen-viswinkels/index.html'),
 (r'juwel|bijouter|jeweller','retail/juweliers/index.html'),
 (r'kapper|kapsalon|hair salon|coiffure|beauty|wellness','retail/kapsalons-wellness/index.html'),
 (r'webshop|woocommerce|e-commerce|ecommerce|boutique en ligne|online store','koppelingen/webshop/index.html'),
 (r'handheld|mobie|mobile|tablet|commande mobile','koppelingen/mobiel-bestellen/index.html'),
 (r'boekhoud|accounting|comptabil','koppelingen/boekhouding/index.html'),
 (r'betaalterminal|payment terminal|terminal de paiement','koppelingen/betaaloplossingen/index.html'),
 (r'licentie|licence|license|abonnement|subscription','prijzen/index.html'),
 (r'bestelzuil|kiosk|borne de commande','horeca.html')]
 for regex,k in patterns:
  if re.search(regex,t):return k
 if intent=='Prijs' and sector=='Algemeen':return 'prijzen/index.html'
 return {'Horeca':'horeca.html','Retail':'retail.html','Mode':'retail/kleding/index.html','Software':'koppelingen.html'}.get(sector,'index.html')
# Carefully selected primary phrases, one intent for each indexable route; no invented metrics.
primary={
'index.html':('kassasysteem kopen of huren','acheter ou louer un système de caisse','rent or buy a POS system'),
'horeca.html':('horeca kassasysteem','système de caisse horeca','hospitality POS system'),
'retail.html':('kassasysteem winkel','système de caisse pour magasin','retail POS system'),
'koppelingen.html':('kassasoftware en koppelingen','logiciel de caisse et intégrations','POS software integrations'),
'prijzen/index.html':('kassasysteem prijs','prix système de caisse','POS system price'),
'contact/index.html':('offerte kassasysteem','devis système de caisse','request a POS quote'),
'over-ons/index.html':('leverancier kassasystemen','fournisseur de systèmes de caisse','POS supplier'),
'horeca/restaurants/index.html':('kassasysteem restaurant','système de caisse restaurant','restaurant POS system'),
'horeca/fastfood/index.html':('kassasysteem frituur','caisse pour friterie','chip shop POS system'),
'horeca/hotels/index.html':('kassasysteem hotel','système de caisse hôtel','hotel POS system'),
'horeca/koffiebars/index.html':('kassasysteem koffiebar','caisse pour café','coffee shop POS system'),
'horeca/bars-clubs/index.html':('kassa café en bar','caisse pour bar et club','bar and club POS system'),
'horeca/pretparken/index.html':('kassasysteem pretpark','caisse pour parc d’attractions','theme park POS system'),
'retail/bakkerijen/index.html':('kassasysteem bakkerij','caisse pour boulangerie','bakery POS system'),
'retail/biowinkels/index.html':('kassasysteem biowinkel','caisse pour magasin bio','organic store POS system'),
'retail/supermarkten/index.html':('kassasysteem supermarkt','caisse supermarché','supermarket POS system'),
'retail/juweliers/index.html':('kassasysteem juwelier','caisse bijouterie','jewellery shop POS system'),
'retail/slagerijen-viswinkels/index.html':('kassasysteem slagerij','caisse boucherie','butcher shop POS system'),
'retail/kleding/index.html':('kassasysteem kledingwinkel','caisse pour boutique de vêtements','clothing store POS system'),
'retail/kapsalons-wellness/index.html':('kassasysteem kapsalon','caisse salon de coiffure','hair salon POS system'),
'koppelingen/boekhouding/index.html':('kassa boekhouding koppeling','intégration caisse comptabilité','POS accounting integration'),
'koppelingen/betaaloplossingen/index.html':('kassasysteem betaalterminal','caisse terminal de paiement','POS payment terminal integration'),
'koppelingen/mobiel-bestellen/index.html':('mobiele kassa handheld','commande mobile caisse','mobile handheld POS ordering'),
'koppelingen/webshop/index.html':('kassasysteem webshop koppelen','intégration caisse boutique en ligne','POS webshop integration'),
'shop/index.html':('kassasystemen en kassa accessoires','caisses et accessoires de caisse','POS systems and accessories'),
'__area__':('kassasystemen in mijn buurt','fournisseur de caisses près de moi','local POS supplier')}
mapping=[]
for idx,lang in enumerate(['nl','fr','en']):
 p=S/f'keywords-{lang.upper()}.csv';fields,rows=read(p)
 for r in rows:r['URL']=ORIGIN+public(ROUTES[target(r)][lang])
 for key,paths in ROUTES.items():
  if key in ['shop/afrekenen/index.html','shop/winkelmandje/index.html']:continue
  url=paths[lang];f=D/(url.lstrip('/')+('index.html' if url.endswith('/') else ''));d=html.fromstring(f.read_text());phrase=primary.get(key,(d.xpath('string(//h1)').strip(),)*3)[idx]
  if not any(norm(r['Zoekwoord'])==norm(phrase) and r['URL']==ORIGIN+public(url) for r in rows):
   rows.append({**dict.fromkeys(fields,''),'Zoekwoord':phrase,'Taal':lang.upper(),'Sector':'Product' if key.startswith('shop/') else 'Pagina','Cluster':phrase,'Intentie':'Vergelijken','Gebied':'geo.json','Prioriteit':'P','URL':ORIGIN+public(url),'Status':'Hypothese; actualiseren in Keyword Planner'})
  related=[r['Zoekwoord'] for r in rows if r['URL']==ORIGIN+public(url) and r['Sector']!='Lokaal' and norm(r['Zoekwoord'])!=norm(phrase)]
  mapping.append({'Taal':lang.upper(),'URL':ORIGIN+public(url),'Hoofdzoekwoord':phrase,'Secundaire zoekwoorden':' | '.join(dict.fromkeys(related[:18])),'Zoekintentie':'Lokale dienstverlening' if key=='__area__' else 'Advies/productinformatie','Conversie':'Contact / offerte','Indexeerbaar':'ja'})
 # Remove exact duplicates but retain historical record in origineel.csv
 seen=set();rows=[r for r in rows if not ((norm(r['Zoekwoord']),r['URL']) in seen or seen.add((norm(r['Zoekwoord']),r['URL'])))]
 write(p,fields,rows)
 print(lang,len(rows))
fields,rows=read(S/'SEA.csv')
# Keep campaigns disabled; use page mappings, not stale historic URLs.
for r in rows:
 l=r['Taal'].lower();sect=r['Sector']; first=r['Zoekwoorden'].split(' / ')[0];r['URL']=ORIGIN+public(ROUTES[target({'Zoekwoord':first,'Sector':sect,'Intentie':r['Intentie']})][l])
 r['Status']='UIT — Keyword Planner, locatie-ID’s en aanbod verifiëren; geen online checkout'
 r['Conversie']='Contactformulier/offerte (geen bestelling)'
write(S/'SEA.csv',fields,rows)
write(S/'mapping.csv',['Taal','URL','Hoofdzoekwoord','Secundaire zoekwoorden','Zoekintentie','Conversie','Indexeerbaar'],mapping)
print('Mapped indexable pages:',len(mapping))
