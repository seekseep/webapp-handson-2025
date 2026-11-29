# 00-thumbnail.svg
# スキーマ: SPLITTING（管理者と一般で結果が分かれる）+ BLOCKAGE（Web API が止める）
# 顧客を消せるのは管理者だけ。守るのは Web API

import pathlib
import sys
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas, PALETTE

c = Canvas(900, 290)
c.text(450, 52, "役割によって、できる操作を変える", scale="xl")

admin = c.node(150, 120, "管理者", emoji_cp="1f9d1-200d-1f4bc", w=70, h=52, label_scale="md")
user = c.node(150, 225, "一般", emoji_cp="1f9d1", w=70, h=52, label_scale="md")
api = c.node(450, 172, "Web API", shape="hexagon", color="purple", w=160, h=88, label_scale="lg")
ok = c.node(750, 120, "削除できる", emoji_cp="2705", w=70, h=52, label_scale="md")
ng = c.node(750, 225, "403 で断る", emoji_cp="26d4", w=70, h=52, label_scale="md")
c.link(admin, api, label="削除", label_scale="sm", label_pos="above")
c.link(user, api, label="削除", label_scale="sm", label_pos="below", primary=False)
c.link(api, ok, label="OK", label_scale="sm", label_pos="above")
c.link(api, ng, label="NG", label_scale="sm", label_pos="below", primary=False)

c.save("00-thumbnail.svg")
