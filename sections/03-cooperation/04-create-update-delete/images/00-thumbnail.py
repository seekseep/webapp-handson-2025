# 00-thumbnail.svg
# スキーマ: SOURCE-PATH-GOAL（クライアントから JSON を送る）
# POST・PUT・DELETE で、作成・更新・削除を Web API に頼む

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "タスクを作る・変える・消す", scale="xl")

client = c.node(150, 140, "クライアント", emoji_cp="1f5a5")
api = c.node(450, 140, "Web API", emoji_cp="2699")
db = c.node(760, 140, "データベース", shape="cylinder", color="gray", w=150, h=110, label_scale="md")
c.link(client, api, label="JSON", label_scale="sm", label_font="technical")
c.link(api, db, label="SQL", label_scale="sm", label_font="technical")
for i, (m, color) in enumerate([("POST 作成", "green"), ("PUT 更新", "blue"), ("DELETE 削除", "red")]):
    c.node(250 + i * 200, 245, m, shape="sticky", color=color, w=170, h=48, label_scale="md")

c.save("00-thumbnail.svg")
