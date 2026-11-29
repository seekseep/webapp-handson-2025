# 00-thumbnail.svg
# スキーマ: PART-WHOLE（1 つの組織に何人もの顧客）
# 組織と顧客を 1 対多でつなぎ、組織ごとに一覧する

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "組織ごとに顧客を分ける", scale="xl")

team = c.node(220, 160, "組織", emoji_cp="1f3e2")
c.sticky(490, 100, 300, 120, color="gray", weight="thin", dash="dashed")
for dx, name in [(-100, "顧客 A"), (0, "顧客 B"), (100, "顧客 C")]:
    c.node(640 + dx, 160, name, emoji_cp="1f464", w=70, h=52, label_scale="md")
c.link(team, (490, 160), label="1 対 多", label_scale="sm")
c.text(450, 268, "組織ごとに顧客を一覧する", scale="sm")

c.save("00-thumbnail.svg")
