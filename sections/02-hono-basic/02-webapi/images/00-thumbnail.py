# 00-thumbnail.svg
# スキーマ: CENTER-PERIPHERY（いろいろなアプリが 1 つの窓口を通る）
# 画面を持つアプリが、窓口を通してデータをやりとりする

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "Web API はアプリどうしの窓口", scale="xl")

web = c.node(160, 110, "Web サイト", emoji_cp="1f310", w=96, h=64, label_scale="md")
app = c.node(160, 215, "スマホアプリ", emoji_cp="1f4f1", w=96, h=64, label_scale="md")
api = c.node(470, 160, "Web API", shape="hexagon", color="purple", w=170, h=92, label_scale="lg")
data = c.node(760, 160, "データ", emoji_cp="1f5c3")
c.link(web, api)
c.link(app, api)
c.link(api, data, primary=False, both=True)

c.save("00-thumbnail.svg")
