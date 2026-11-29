# 00-thumbnail.svg
# スキーマ: CYCLE（ブラウザから開くと、Web API が返す）
# 手元で Web API を起動して、ブラウザで結果を確かめる

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "Express のプロジェクトを用意する", scale="xl")

browser = c.node(190, 160, "ブラウザ", emoji_cp="1f310")
api = c.node(710, 160, "Web API", emoji_cp="2699")
c.link(browser, api, label="localhost:3000", label_scale="sm", label_font="technical", offset=22)
c.link(api, browser, label="Hello Express!", label_scale="sm", label_font="technical", offset=22, primary=False)
c.text(450, 268, "手元で起動して確かめる", scale="sm")

c.save("00-thumbnail.svg")
