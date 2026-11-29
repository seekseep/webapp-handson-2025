# 00-thumbnail.svg
# スキーマ: SOURCE-PATH-GOAL（ブラウザ→Web API→データベース）
# Web API がデータベースから会社を取り出して返す

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "Web API がデータベースを読んで返す", scale="xl")

browser = c.node(150, 160, "ブラウザ", emoji_cp="1f310")
api = c.node(450, 160, "Web API", emoji_cp="2699")
db = c.node(760, 160, "データベース", shape="cylinder", color="gray", w=150, h=120, label_scale="md")
c.link(browser, api, label="GET /companies", label_scale="sm", label_font="technical")
c.link(api, db, label="SQL", label_scale="sm", label_font="technical")
c.text(450, 268, "会社の一覧・取得・作成", scale="sm")

c.save("00-thumbnail.svg")
