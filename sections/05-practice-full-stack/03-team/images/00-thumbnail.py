# 00-thumbnail.svg
# スキーマ: PART-WHOLE（組織のテーブルと顧客のテーブルを 1 対多でつなぐ）
# teams テーブルを足し、組織ごとに顧客を一覧する

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "顧客を組織で分ける", scale="xl")

team = c.node(240, 155, "teams", shape="cylinder", color="green", w=170, h=120, label_scale="md")
cus = c.node(660, 155, "customers", shape="cylinder", color="blue", w=170, h=120, label_scale="md")
c.link(team, cus, label="1 対 多", label_scale="sm")
c.text(450, 268, "組織ごとに顧客を一覧する", scale="sm")

c.save("00-thumbnail.svg")
