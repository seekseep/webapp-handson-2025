# 00-thumbnail.svg
# スキーマ: SOURCE-PATH-GOAL（ページからページへ移る）
# 1 つのページの中で、URL に合わせて画面を出し分ける（SPA）

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "URL ごとに画面を切り替える", scale="xl")

top = c.node(170, 160, "トップ", emoji_cp="1f3e0")
sale = c.node(450, 160, "セール", emoji_cp="1f3f7")
item = c.node(730, 160, "商品", emoji_cp="1f4e6")
c.link(top, sale, label="/sale", label_scale="sm", label_font="technical")
c.link(sale, item, label="/items/1", label_scale="sm", label_font="technical")
c.text(450, 268, "読み込み直さずに切り替える（SPA）", scale="sm")

c.save("00-thumbnail.svg")
