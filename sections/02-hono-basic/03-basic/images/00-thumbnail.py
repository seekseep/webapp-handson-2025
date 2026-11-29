# 00-thumbnail.svg
# スキーマ: CYCLE（パスを指定して、JSON を受け取る）
# パスやパスパラメータで、返すデータを変える

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "URL に合わせて JSON を返す", scale="xl")

browser = c.node(140, 160, "ブラウザ", emoji_cp="1f310")
api = c.node(470, 160, "Web API", emoji_cp="1f525")
json = c.node(760, 160, '{ "id": 1 }', shape="sticky", color="yellow", w=180, h=72, label_scale="md")
c.link(browser, api, label="GET /users/1", label_scale="sm", label_font="technical")
c.link(api, json, label="JSON", label_scale="sm", label_font="technical", primary=False)
c.text(450, 268, "パスごとに返すものを変える", scale="sm")

c.save("00-thumbnail.svg")
