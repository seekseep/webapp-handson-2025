# 00-thumbnail.svg
# スキーマ: CONTAINER（データベースにデータをしまう）+ CYCLE（入れて、取り出す）
# INSERT で入れ、SELECT で取り出し、DELETE で消す

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "SQL でデータを出し入れする", scale="xl")

pc = c.node(200, 160, "ターミナル", emoji_cp="1f4bb")
db = c.node(680, 160, "SQLite", shape="cylinder", color="gray", w=150, h=120, label_scale="lg")
c.link(pc, db, label="INSERT", label_scale="sm", label_font="technical", offset=22)
c.link(db, pc, label="SELECT", label_scale="sm", label_font="technical", offset=22, primary=False)
c.text(450, 268, "表にデータを入れて、取り出す", scale="sm")

c.save("00-thumbnail.svg")
