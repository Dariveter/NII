"""Собирает открытки: template.html + cards/*.json -> out/<имя>.html (один файл, шрифты внутри)."""
import base64, glob, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SKILL = glob.glob('/root/.claude/skills/synced/*/nii-design-system/SKILL.md')[0]

def b64(p):
    return base64.b64encode(open(p, 'rb').read()).decode()

fonts = os.path.join(HERE, 'fonts')
FONTS_CSS = '\n'.join([
    f'@font-face{{font-family:"PP Neue Machina";font-weight:800;font-display:swap;src:url(data:font/woff2;base64,{b64(fonts + "/PPNeueMachina-Ultrabold.woff2")}) format("woff2")}}',
    f'@font-face{{font-family:"PP Neue Machina";font-weight:400;font-display:swap;src:url(data:font/woff2;base64,{b64(fonts + "/PPNeueMachina-Regular.woff2")}) format("woff2")}}',
    f'@font-face{{font-family:Onest;font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,{b64(fonts + "/Onest-VariableFont_wght.woff2")}) format("woff2")}}',
])

svg = re.search(r'```svg\n(.*?)```', open(SKILL, encoding='utf-8').read(), re.S).group(1)
svg = svg.replace('fill="#000000"', 'fill="#FFFFFF"')
svg = re.sub(r'width="[\d.]+" height="[\d.]+"', 'width="100%" style="display:block" role="img" aria-label="НИИ Нейросетей"', svg, count=1)

tpl = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
os.makedirs(os.path.join(HERE, sys.argv[2] if len(sys.argv)>2 else 'out'), exist_ok=True)
for path in sorted(glob.glob(os.path.join(HERE, sys.argv[1] if len(sys.argv)>1 else 'cards', '*.json'))):
    card = json.load(open(path, encoding='utf-8'))
    data = json.dumps(card, ensure_ascii=False, indent=2).replace('</', '<\\/')
    html = (tpl.replace('__FONTS_CSS__', FONTS_CSS).replace('__LOGO__', svg)
               .replace('__TITLE__', card['title']).replace('__CARD_JSON__', data))
    out = os.path.join(HERE, sys.argv[2] if len(sys.argv)>2 else 'out', os.path.basename(path)[:-5] + '.html')
    open(out, 'w', encoding='utf-8').write(html)
    print(out, len(html) // 1024, 'KB')
