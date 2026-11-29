# 00-thumbnail.svg
# スキーマ: SOURCE-PATH-GOAL（入力→フォーム→送信）
# 入力した値を状態に持ち、送信のときに使う

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "フォームで入力を受け取る", scale="xl")

user = c.node(160, 160, "入力", emoji_cp="2328")
form = c.node(450, 160, "フォーム", emoji_cp="1f4dd")
send = c.node(740, 160, "送信", emoji_cp="1f4e8")
c.link(user, form, label="値", label_scale="sm")
c.link(form, send, label="submit", label_scale="sm", label_font="technical")
c.text(450, 268, "HTML の機能と React の機能をくらべる", scale="sm")

c.save("00-thumbnail.svg")
