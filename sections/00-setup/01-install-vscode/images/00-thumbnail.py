# 00-thumbnail.svg
# スキーマ: SOURCE-PATH-GOAL（公式サイト→インストーラー→エディタ）
# 公式サイトから入れて、コードを書く道具をそろえる

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "VS Code をインストールする", scale="xl")

site = c.node(170, 160, "公式サイト", emoji_cp="1f310")
pkg = c.node(450, 160, "インストーラー", emoji_cp="1f4e6")
editor = c.node(730, 160, "VS Code", emoji_cp="1f4dd")
c.link(site, pkg, label="ダウンロード", label_scale="sm")
c.link(pkg, editor, label="インストール", label_scale="sm")
c.text(450, 268, "コードを書く道具をそろえる", scale="sm")

c.save("00-thumbnail.svg")
