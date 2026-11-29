# 00-thumbnail.svg
# スキーマ: CONTAINER（データベースは 1 つのファイル）
# サーバーを立てずに、ファイル 1 つで使えるデータベース

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "SQLite を入れる", scale="xl")

pc = c.node(240, 160, "パソコン", emoji_cp="1f4bb")
db = c.node(620, 160, "app.db", shape="cylinder", color="gray", w=150, h=120, label_scale="lg")
c.link(pc, db, label="sqlite3", label_scale="sm", label_font="technical")
c.text(450, 268, "ファイル 1 つで使える軽いデータベース", scale="sm")

c.save("00-thumbnail.svg")
