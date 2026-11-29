# 00-thumbnail.svg
# スキーマ: SOURCE-PATH-GOAL（作成画面→保存→一覧画面）
# まずは顧客だけの小さな形から作る

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "顧客を登録して一覧する", scale="xl")

form = c.node(160, 160, "作成画面", emoji_cp="1f4dd")
store = c.node(450, 160, "localStorage", emoji_cp="1f4be")
list_ = c.node(740, 160, "一覧画面", emoji_cp="1f4cb")
c.link(form, store, label="保存", label_scale="sm")
c.link(store, list_, label="読み出す", label_scale="sm")
c.text(450, 268, "まずは顧客だけの小さな形から", scale="sm")

c.save("00-thumbnail.svg")
