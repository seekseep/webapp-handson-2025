# 00-thumbnail.svg
# スキーマ: BLOCKAGE（途中で止められる）→ 許可で通す
# fetch で呼ぶと CORS で止められ、Web API が許可すると通る

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "クライアントから Web API を呼ぶ", scale="xl")

client = c.node(140, 160, "クライアント", emoji_cp="1f5a5")
gate = c.node(420, 160, "CORS", emoji_cp="1f6a7")
api = c.node(760, 160, "Web API", emoji_cp="2699")
c.link(client, gate, label="fetch", label_scale="sm", label_font="technical")
c.link(gate, api, label="許可があれば通る", label_scale="sm")
c.text(450, 268, "オリジンが違うと、ブラウザが止める", scale="sm")

c.save("00-thumbnail.svg")
