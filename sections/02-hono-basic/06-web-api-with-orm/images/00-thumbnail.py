# 00-thumbnail.svg
# スキーマ: SOURCE-PATH-GOAL（コード→ORM→データベース）
# SQL を直接書かず、モデルのメソッドでデータを扱う

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "ORM でデータベースを扱う", scale="xl")

code = c.node(170, 160, "Company.findAll()", shape="sticky", color="yellow", w=230, h=72, label_scale="md")
orm = c.node(480, 160, "ORM", shape="hexagon", color="purple", w=150, h=86, label_scale="lg")
db = c.node(760, 160, "データベース", shape="cylinder", color="gray", w=150, h=120, label_scale="md")
c.link(code, orm)
c.link(orm, db, label="SQL", label_scale="sm", label_font="technical")
c.text(450, 268, "SQL を書かずにモデルで扱う", scale="sm")

c.save("00-thumbnail.svg")
