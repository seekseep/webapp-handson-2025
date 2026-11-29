# 00-thumbnail.svg
# スキーマ: PART-WHOLE（App の中に部品が並ぶ）
# 同じ部品を props を変えて使い回す

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "部品に分けて組み立てる", scale="xl")

app = c.sticky(250, 82, 400, 160, color="blue")
c.text(450, 114, "App", scale="lg", fill=PALETTE["blue"]["text"], font="technical")
for i, name in enumerate(["田中", "佐藤", "鈴木"]):
    cx = 320 + i * 130
    c.node(cx, 182, name, shape="sticky", color="yellow", w=110, h=72, label_scale="md")
c.text(450, 272, "同じ部品を、props を変えて使い回す", scale="sm")

c.save("00-thumbnail.svg")
