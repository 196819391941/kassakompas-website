# Run from repository root with Playwright, Chromium, WebKit and the current
# https://www.googletagmanager.com/gtag/js?id=G-ZZ5CPRMBME saved in /tmp/tag.js.
# All browser requests are intercepted. No lead, payment or GA event is sent.
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys, re
from urllib.parse import urlsplit,unquote
root='https://kassakompas.be'
link='#kk-no-ga4-86ce29718a4d'
with sync_playwright() as pw:
 for name in [v for v in sys.argv[1:] if v != "--demo"] or ['Desktop Chrome','iPhone 13','Pixel 7','iPad Pro 11']:
  device=pw.devices[name].copy()
  engine=device.pop('default_browser_type')
  b=getattr(pw,engine).launch(**({'executable_path':'/usr/bin/chromium'} if engine=='chromium' else {}))
  c=b.new_context(**device,service_workers='block')
  events=[]; tags=[]
  success=False
  def route(r):
   req=r.request
   u=req.url
   if u.endswith('/api/contact'): return r.fulfill(json={'ok':success},headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'POST, OPTIONS'})
   if u.startswith(root+'/'):
    f=Path('dist'+urlsplit(u).path)
    if f.is_dir(): f=f/'index.html'
    if f.is_file() and f.suffix in ['.html','.js','.css','.json']:return r.fulfill(path=f)
   elif u=='https://www.googletagmanager.com/gtag/js?id=G-ZZ5CPRMBME':
    tags.append(u)
    return r.fulfill(path='/tmp/tag.js')
   elif 'google' in u or 'collect' in u:
    events.append(unquote(u+' '+(req.post_data or '')))
    return r.fulfill(status=204,headers={'Access-Control-Allow-Origin':'*'})
   r.abort()
  c.route('**/*',route)
  p=c.new_page()
  p.set_default_timeout(25000)
  def visit(path):
   p.goto(root+path)
   p.wait_for_timeout(300)
  if '--demo' in sys.argv:
   visit('/')
   p.locator('#kk-choice button').last.click()
   p.wait_for_timeout(900)
   p.locator('.estimate-trigger').first.evaluate('b=>b.click()')
   for field in ['business','situation',None,'timing','format']:
    if field:p.locator('dialog[open] [name='+field+']').first.evaluate('b=>b.click()')
    p.locator('[data-command='+('request' if field=='format' else 'next')+']').click()
   p.wait_for_timeout(6400)
   p.reload();p.wait_for_timeout(6400)
   assert ' '.join(events).count('en=demo_click')==1 and 'en=generate_lead' not in ' '.join(events),re.findall('en=([a-z_]+)',' '.join(events))
   print(name,p.url.split('?')[0],re.findall('en=([a-z_]+)',' '.join(events)))
   b.close()
   continue
  quote = name in ['Desktop Chrome','iPhone 13']
  p.goto(root+'/contact/?utm_campaign=horeca&utm_content=private&utm_term=private%40mail.be&token=private',referer='https://chatgpt.com/c/private')
  if not quote:
   p.locator('#kk-choice button').first.click()
   visit('/fr/contact/')
   assert not tags and not events
   p.locator('#kk-settings').click()
  p.locator('#kk-choice button').last.click()
  p.wait_for_timeout(800)
  p.evaluate("""()=>{document.addEventListener('click',e=>{if(e.target.closest('a'))e.preventDefault()});document.querySelector('a[href^="tel:"]').click()}""")
  if quote: p.locator('#kk-quote').check()
  for k,v in [('naam','private'),('email','private@example.org'),('telefoon','0471234567')]:p.fill('[name='+k+']',v)
  for success in [False,True]:
   p.locator('#contact-form button[type=submit]').click()
   p.wait_for_timeout(800)
   print(success,p.locator('#form-status').inner_text()[:70])
  p.wait_for_timeout(4200)
  visit('/en/')
  p.wait_for_timeout(6200)
  data = ' '.join(events)
  assert len(tags)==2 and data.count('en=page_view')==2
  assert data.count('en=phone_click')==1 and data.count('en=quote_click')==int(quote)
  assert data.count('en=generate_lead')==1 and ('ep.lead_type='+('quote' if quote else 'contact')) in data
  for k in ['cid','sid']:
   assert len(set(re.findall('&'+k+'=([0-9.]+)',data)))==1
  assert not any(x in data for x in ['private','0471234567','en=scroll','en=purchase'])
  print(name,'conversions OK')
  if not quote:
   b.close()
   continue
  p.evaluate('localStorage.clear()')
  p.goto('about:blank')
  hosts=['www.google.be','www.bing.com','chatgpt.com','gemini.google.com','copilot.microsoft.com','www.perplexity.ai','chat.openai.com','copilot.com','claude.ai','grok.com','chat.deepseek.com']
  sources=['google','bing','chatgpt','gemini','copilot','perplexity','chatgpt','copilot','claude','grok','deepseek']
  for i,h in enumerate(hosts+['private.invalid']*4):
   events.clear();tags.clear()
   c.clear_cookies()
   path=['/','/fr/','/en/'][i%3]
   query='?email=private%40example.org&utm_term=private&utm_campaign=horeca_2026&token=private'
   case=i-len(hosts)
   if case==0: query+='&utm_source=bing&utm_medium=cpc&utm_content=cta'
   if case in (1,2):query+='&gclid='+'X'*35
   if case==3:query+='&msclkid='+'a'*32
   p.goto(root+path+query+'#private',referer='https://'+h+'/private?token=private')
   if i==0:
    assert not tags
    p.locator('#kk-choice button').last.click()
   if case==1:
    p.locator('#kk-settings').click()
    p.locator('#kk-ad-choice').check()
    p.locator('#kk-choice button').last.click()
   p.wait_for_timeout(1450)
   p.goto("about:blank"); p.wait_for_timeout(350)
   data=' '.join(events)
   src=(sources+['bing',None,'google','bing'])[i]
   assert len(tags)==1 and data.count('en=page_view')==1,(i,tags,data)
   assert 'private' not in data and 'X'*30 not in data and 'a'*32 not in data and 'utm_campaign=horeca_2026' in data,data
   if src: assert 'utm_source='+src in data and 'utm_medium='+('cpc' if case>=0 else 'organic' if i<2 else 'ai-assistant') in data,data
   else: assert 'utm_source' not in data
   print(name,i,src,'OK',flush=True)
  for routepath in ['/'+link,'/en/','/fr/contact/']:
   tags.clear(); events.clear()
   visit(routepath)
   assert not tags and not events
  print(name,'excluded OK')
  b.close()
