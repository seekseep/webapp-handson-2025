# 00-thumbnail.svg
# スキーマ: PART-WHOLE（1 人の顧客に何枚ものノート）
# 仕様を考えて、自分で機能を足す

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "顧客ごとにノートを残す", scale="xl")

person = c.node(220, 160, "顧客", emoji_cp="1f464")
c.sticky(490, 100, 300, 120, color="gray", weight="thin", dash="dashed")
for dx in (-100, 0, 100):
    c.node(640 + dx, 160, "ノート", emoji_cp="1f5d2", w=70, h=52, label_scale="md")
c.link(person, (490, 160), label="1 対 多", label_scale="sm")
c.text(450, 268, "仕様を考えて、自分で機能を足す", scale="sm")

c.save("00-thumbnail.svg")
