# 00-thumbnail.svg
# スキーマ: PART-WHOLE（顧客のテーブルとノートのテーブルを 1 対多でつなぐ）
# notes テーブルを足し、顧客ごとのノートを Web API で扱う

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "顧客にノートを足す", scale="xl")

cus = c.node(240, 155, "customers", shape="cylinder", color="blue", w=170, h=120, label_scale="md")
note = c.node(660, 155, "notes", shape="cylinder", color="yellow", w=170, h=120, label_scale="md")
c.link(cus, note, label="1 対 多", label_scale="sm")
c.text(450, 268, "GET /customers/:id/notes", scale="sm", font="technical")

c.save("00-thumbnail.svg")
