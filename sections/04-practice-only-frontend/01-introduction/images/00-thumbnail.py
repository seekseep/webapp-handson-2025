# 00-thumbnail.svg
# スキーマ: CONTAINER（ブラウザの中で完結する）
# データは localStorage に保存し、あとで Web API に置き換える

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "ブラウザだけで顧客管理アプリを作る", scale="xl")

c.sticky(90, 82, 440, 160, color="blue")
c.text(310, 112, "ブラウザ", scale="md", fill=PALETTE["blue"]["text"])
app = c.node(200, 180, "React の画面", emoji_cp="1f5a5", w=90, h=60, label_scale="md")
store = c.node(420, 180, "localStorage", emoji_cp="1f4be", w=90, h=60, label_scale="md")
c.link(app, store, both=True)
api = c.node(730, 162, "Web API（05 章）", emoji_cp="2699", label_scale="md")
c.link((530, 162), api, label="あとで置き換える", label_scale="sm", dash="dashed", primary=False, label_pos="above")

c.save("00-thumbnail.svg")
