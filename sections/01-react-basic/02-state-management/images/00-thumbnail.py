# 00-thumbnail.svg
# スキーマ: SOURCE-PATH-GOAL（操作→状態→画面）
# 宣言的 UI: 画面を直接書きかえず、状態を変える

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "状態を変えると、画面が変わる", scale="xl")

click = c.node(160, 160, "クリック", emoji_cp="1f446")
state = c.node(450, 160, "count = 1", shape="sticky", color="yellow", w=190, h=80, label_scale="lg")
view = c.node(740, 160, "画面", emoji_cp="1f5a5")
c.link(click, state, label="状態を変える", label_scale="sm")
c.link(state, view, label="描き直す", label_scale="sm")
c.text(450, 268, "画面は状態から作られる（宣言的 UI）", scale="sm")

c.save("00-thumbnail.svg")
