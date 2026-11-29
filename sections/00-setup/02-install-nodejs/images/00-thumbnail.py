# 00-thumbnail.svg
# スキーマ: CENTER-PERIPHERY（JavaScript が 2 つの場所で動く）
# ブラウザの中だけでなく、パソコンの上でも JavaScript が動く

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "Node.js で JavaScript を動かす", scale="xl")

js = c.node(450, 155, "JavaScript", shape="sticky", color="yellow", w=190, h=80, label_scale="lg")
browser = c.node(160, 155, "ブラウザ", emoji_cp="1f310")
pc = c.node(740, 155, "Node.js", emoji_cp="1f4bb")
c.link(js, browser, label="いままで", label_scale="sm", primary=False)
c.link(js, pc, label="これから", label_scale="sm")
c.text(450, 268, "ブラウザの外でも動く", scale="sm")

c.save("00-thumbnail.svg")
