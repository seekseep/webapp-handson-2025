# 00-thumbnail.svg
# スキーマ: SOURCE-PATH-GOAL（データベース→Web API→クライアント）
# 取り出したタスクを一覧と詳細に出し、読み込み中とエラーも表示する

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "データベースのタスクを画面に出す", scale="xl")

db = c.node(150, 160, "データベース", shape="cylinder", color="gray", w=150, h=120, label_scale="md")
api = c.node(450, 160, "Web API", emoji_cp="2699")
client = c.node(750, 160, "クライアント", emoji_cp="1f5a5")
c.link(db, api, label="タスク", label_scale="sm")
c.link(api, client, label="JSON", label_scale="sm", label_font="technical")
c.text(450, 268, "読み込み中とエラーも表示する", scale="sm")

c.save("00-thumbnail.svg")
