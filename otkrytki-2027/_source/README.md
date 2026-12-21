# Новогодние открытки НИИ Нейросетей — шаблон

- `template.html` — общий движок: снег, гирлянда, фигуры из частиц, салют, звук.
- `cards/*.json` — одна история = один файл: тексты экранов и фигуры.
- `gen_cards.py` — короткие описания историй, из которых получаются JSON.
- `build.py` — собирает `out/<имя>.html`: один файл, шрифты и логотип внутри. Файлы шрифтов (папка `fonts/`, woff2) в репозиторий не кладём — они в дизайн-системе НИИ.

Новая открытка: добавьте вызов `card(...)` в `gen_cards.py` (или скопируйте любой JSON в `cards/`),
затем `python3 gen_cards.py && python3 build.py`.

Фигуры: gift, snowflake, house, globe (pins), family, tree, heart, star, note, plane, sun, palm, suitcase,
sunsmile, bolt, bike, cup, hearts3, hourglass, sparkle, compass, growth, headphones, armchair, stones,
moon, bulb, key, text (любые цифры и слова), emoji.
Разметка в текстах: ==слово== — жёлтый маркер, **слово** — бирюзовый акцент.
Открыть конкретный экран: файл.html#4
