#!/usr/bin/env bash
# 前の節のプロジェクトをコピーして、次の節のディレクトリを作る。
#
#   tools/copy-lecture.sh sections/01-basics/01-hello sections/01-basics/02-routing
#
# コピーするのは git の追跡ファイルと、未追跡だが .gitignore されていないファイルだけ
# （node_modules/ dist/ .env などは入らない）。教材ファイル（LECTURE.md・README.md・images/・demos/・generated/）は
# 節ごとに書くのでコピーしない。コピーしたあと、その節の差分を足して LECTURE.md に ::diff / ::tree を書く。
set -euo pipefail
from="${1:?from}"
to="${2:?to}"
cd "$(git rev-parse --show-toplevel)"
mkdir -p "$to"
git ls-files -z --cached --others --exclude-standard -- "$from" \
  | while IFS= read -r -d '' f; do
      rel="${f#"$from"/}"
      case "$rel" in
        LECTURE.md|README.md|images/*|demos/*|generated/*) continue ;;
      esac
      [ -e "$f" ] || continue
      mkdir -p "$to/$(dirname "$rel")"
      cp -p "$f" "$to/$rel"
    done
echo "copied $from -> $to"
