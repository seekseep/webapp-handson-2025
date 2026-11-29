# 00-thumbnail.svg
# スキーマ: CYCLE（保存して、開き直したら読み出す）
# localStorage に保存した値は、再読み込みしても消えない

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "ブラウザにデータを残す", scale="xl")

view = c.node(200, 160, "画面", emoji_cp="1f5a5")
store = c.node(700, 160, "localStorage", emoji_cp="1f4be")
c.link(view, store, label="保存", label_scale="sm", offset=22)
c.link(store, view, label="読み出す", label_scale="sm", offset=22, primary=False)
c.text(450, 268, "再読み込みしても消えない", scale="sm")

c.save("00-thumbnail.svg")
