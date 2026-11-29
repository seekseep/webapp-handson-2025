# 00-thumbnail.svg
# スキーマ: PART-WHOLE（学んだ 6 つのことを並べる）
# プロジェクト・状態・部品・フォーム・非同期・保存

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "React で学んだことを振り返る", scale="xl")

items = [("プロジェクト", "blue"), ("状態", "yellow"), ("コンポーネント", "green"),
         ("フォーム", "orange"), ("非同期処理", "purple"), ("localStorage", "teal")]
for i, (name, color) in enumerate(items):
    col, row = i % 3, i // 3
    c.node(190 + col * 260, 125 + row * 90, name, shape="sticky", color=color, w=220, h=66, label_scale="md")

c.save("00-thumbnail.svg")
