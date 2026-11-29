# 00-thumbnail.svg
# スキーマ: SOURCE-PATH-GOAL（作る→起動→ブラウザで見る）
# コマンドでプロジェクトを作り、開発用サーバーで画面を開く

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "Vite で React のプロジェクトを作る", scale="xl")

vite = c.node(170, 160, "Vite", emoji_cp="26a1")
proj = c.node(450, 160, "プロジェクト", emoji_cp="1f4c1")
browser = c.node(730, 160, "ブラウザ", emoji_cp="1f310")
c.link(vite, proj, label="作る", label_scale="sm")
c.link(proj, browser, label="npm run dev", label_scale="sm", label_font="technical")
c.text(450, 268, "React の画面が表示されるまで", scale="sm")

c.save("00-thumbnail.svg")
