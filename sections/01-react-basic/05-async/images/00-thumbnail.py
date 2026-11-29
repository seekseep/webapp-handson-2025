# 00-thumbnail.svg
# スキーマ: CYCLE（リクエストして、待って、レスポンスを受け取る）
# 通信を待つあいだも画面は止まらない（非同期処理）

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "郵便番号から住所を取ってくる", scale="xl")

browser = c.node(190, 160, "ブラウザ", emoji_cp="1f310")
api = c.node(710, 160, "郵便番号 API", emoji_cp="1f4ee")
c.link(browser, api, label="郵便番号", label_scale="sm", offset=22)
c.link(api, browser, label="住所", label_scale="sm", offset=22, primary=False)
c.text(450, 268, "待っているあいだは「読み込み中」を出す", scale="sm")

c.save("00-thumbnail.svg")
