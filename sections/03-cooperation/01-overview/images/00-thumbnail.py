# 00-thumbnail.svg
# スキーマ: SOURCE-PATH-GOAL（3 つの部品が順につながる）
# React・Express・SQLite をつないで 1 つの Web アプリにする

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "クライアントと Web API とデータベース", scale="xl")

client = c.node(150, 160, "クライアント", emoji_cp="1f5a5")
api = c.node(450, 160, "Web API", emoji_cp="2699")
db = c.node(760, 160, "データベース", shape="cylinder", color="gray", w=150, h=120, label_scale="md")
c.link(client, api, label="HTTP・JSON", label_scale="sm", both=True)
c.link(api, db, label="SQL", label_scale="sm", label_font="technical", both=True)
c.text(450, 268, "3 つの部品で 1 つの Web アプリ", scale="sm")

c.save("00-thumbnail.svg")
