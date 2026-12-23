"""Собирает otkrytki-2027/nn6/<папка>/index.html. Картинки, шрифты, стили и движок общие: nn6/shared/.
Правка дизайна: template.html или app.js, затем python3 build.py. Все открытки обновятся сразу."""
import json,re,hashlib,pathlib
from cards import CARDS
H=pathlib.Path(__file__).parent; OUT=H.parent.parent/'nn6'; SH=OUT/'shared'
URL='https://dariveter.github.io/NII/otkrytki-2027/nn6/'
t=(H/'template.html').read_text(); js=(H/'app.js').read_text(); logo=(H/'logo.svg').read_text()
RNG={'cyrillic':'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116','latin':'U+0000-00FF,U+2000-206F,U+20AC'}
fonts=''.join('@font-face{font-family:"%s";font-weight:%s;font-display:block;src:url(fonts/%s-%s.woff2) format("woff2");unicode-range:%s}\n'%(n,w,f,s,u) for n,f,w in (('Marck Script','marck-script','400'),('Oranienbaum','oranienbaum','400'),('Jost','jost','100 900')) for s,u in RNG.items())
css=re.search(r'<style>\n(.*?)</style>',t,re.S).group(1).replace('{{FONTS}}',fonts)
css=re.sub(r'url\(\{\{(\w+)\}\}\)',r'url(img/\1.webp)',css)
(SH/'style.css').write_text(css)
js="const IMG=Object.fromEntries(['gpt','claude','gemini','star','robot_down','robot_up','robot_back'].map(k=>[k,'../shared/img/'+k+'.webp']));\n"+js
(SH/'app.js').write_text(js)
v=hashlib.sha1((css+js).encode()).hexdigest()[:8]
page=re.sub(r'<style>.*?</style>',lambda m:f'<link rel="stylesheet" href="../shared/style.css?v={v}">',t,flags=re.S)
page=re.sub(r'<script>.*?</script>',lambda m:'<script>const D={{DATA}};</script>\n<script src="../shared/app.js?v='+v+'"></script>',page,flags=re.S)
page=re.sub(r'\{\{(branch|star|stamp|lettering)\}\}',r'../shared/img/\1.webp',page).replace('{{LOGO}}',logo)
pre=''.join(f'<link rel="preload" href="../shared/fonts/{f}-{k}.woff2" as="font" type="font/woff2" crossorigin>\n' for f in ('marck-script','oranienbaum','jost') for k in ('cyrillic','latin'))
page=page.replace('<link rel="stylesheet"',pre+'<link rel="stylesheet"',1)
page=page.replace('</title>','</title>\n<meta property="og:type" content="website">\n<meta property="og:image" content="'+URL+'shared/preview.jpg">\n<meta name="twitter:card" content="summary_large_image">')
slugs=[c[0] for c in CARDS]; assert len(set(slugs))==len(slugs)
for slug,name,to,where,letter,(n,idle,prog,done),w in CARDS:
    assert len(w)==5
    d=dict(to=to,where=where,greeting=f'{name}, с Новым годом!',letter=letter,lights=dict(count=n,idle=idle,progress=prog,done=done),slip='На ёлке пять пожеланий. Нажмите на любую игрушку',wishes=dict(zip(('gpt','claude','gemini','star','robot'),w)))
    p=page.replace('{{TITLE}}',f'{name}, вам письмо от НИИ Нейросетей').replace('{{DATA}}',json.dumps(d,ensure_ascii=False).replace('</','<\\/'))
    assert '{{' not in p, re.findall(r'\{\{.*?\}\}',p)
    (OUT/slug).mkdir(exist_ok=True); (OUT/slug/'index.html').write_text(p)
print(len(CARDS),'открыток, версия',v)
