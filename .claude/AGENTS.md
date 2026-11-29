# AGENTS.md - プロジェクト方針

## プロジェクト概要

React と Express を使って Web アプリ開発の基本を学ぶハンズオン教材（「Webアプリ開発の基本を学ぶハンズオン」）。
2025 年に Markdown だけで書いた教材を、handson-builder スキルの骨格（`sections/` ＋ Starlight の `site/`）に移した。

- 章: 00-setup（環境構築・本文だけ）／01-react-basic（Vite ＋ React の `my-react-app` を節ごとに書き換える）／
  02-express-basic（01・03 は Express の `my-app`、05・06 は Express ＋ SQLite（05 は `sqlite3` で SQL を直接、06 は Sequelize）の `sequelize-api`。02・04 は本文だけ）／
  04-practice-only-frontend（Vite ＋ React ＋ React Router で localStorage に保存する顧客管理アプリ `my-crm`。01・04 は本文だけ）／
  03-cooperation（節のディレクトリに `api/`（Express ＋ Sequelize ＋ SQLite）と `client/`（Vite ＋ React ＋ React Router）を並べたタスク管理アプリ `todo-app`。01 は本文だけ）／
  05-practice-full-stack（04 と同じ顧客管理アプリを `api/` ＋ `client/` で作り直す `my-crm`。顧客 → ノート → 組織 → 権限）
- Web API はすべて Express 5（JavaScript、`node --watch src/index.js`）で書く。ORM は Express とよく組み合わせる Sequelize（Prisma は使わない）。
  どの章も Express の書き方をそろえている:
  - `src/index.js` … `express()`、`cors`、`express.json()`、ルーターを `app.use('/customers', customers)` でつなぐ、
    最後に 404 のミドルウェアと、エラーのミドルウェア `(err, req, res, next)`（`err.status` が 400 番台なら
    「本文を読めない」、それ以外は `console.error` して 500。どちらも `{ message }` の JSON）、`app.listen(3000, (error) => ...)`
  - `src/routes/<resource>.js` … `express.Router()` に `/` から書き、`export default router`。async のハンドラーで throw / reject した
    エラーは Express 5 が自動でエラーのミドルウェアに渡すので、try/catch は書かない
  - 返し方は `res.json()`・`res.status(404).json({ message })`・`res.status(201).json()`・`res.status(204).end()`。
    `req.body` は JSON でないとき `undefined` なので、`req.body ?? {}` か `function readX(body = {})` で受ける
  - 05-04 のミドルウェアは `(req, res, next)` で、`req.user` に利用者を入れる。`app.use('/customers', currentUser, customers)` で付ける
  データベースは `api/db/init.sql` を `npm run db:init`（`api/db/init.js` が `sqlite3` パッケージで流す）で作る。`sqlite3` コマンドが無くても動くようにするため。
  CORS は Vite のプロキシではなく `cors` パッケージで `http://localhost:5173` だけを許可する（別のオリジンであることを学ぶため）。
  05-04 は `allowedHeaders` に `X-User-Id` を足す。02 章の 05・06 は開発者ツールから呼ぶので `cors()`（すべて許可）のまま
- 05-04（権限）の利用者は `X-User-Id` ヘッダーで送るだけの学習用の簡略化。本文の `:::danger` で本番では使えないことを明記している。
  変えるときもこの注意は消さない
- `api/` と `client/` を並べた節もプロジェクトとして扱うよう、`site/scripts/libs/lectures.mjs` の `PROJECT_MARKERS` に `api` と `client` を足している
- スタックは handson-builder の 4 択のどれでもない（Vite ＋ React のクライアント、Express の Node.js サーバー）。
  節の形は **project 方式**（節のディレクトリに `package.json` を置く。03・05 章は `api/` と `client/` にそれぞれ置く）。すべて JavaScript
- 章ごとに別のアプリを作るので、`site/scripts/libs/lectures.mjs` の `PREVIOUS_ACROSS_CHAPTERS` は `false`。
  02 章の 05 は 03（`my-app`）と別のアプリなので `::tree{from="none"}`・`::diff{from="none"}` にしている
- 本文の多くは、同じファイルを 1 つの節の中で何度も書き換えていく流れ。節のディレクトリは「その節の最後の状態」
  （「実装例」がある節は実装例）なので、途中の段階のコードは本文に手で書いたまま残している。`::diff` は、
  その節で 1 回だけ作る・書き換えるファイル（ファイル分割で作るコンポーネント、モデル、`init.sql` など）と、
  コマンドが変えた `package.json`（`by="command"`）、Vite が作った直後との差分（`base="generated"`。01-react-basic/01-setup-project と 05-practice-full-stack/01-customer の `generated/`）に使っている
- 図は Mermaid で本文に書いている（GitHub ではそのまま図になる）。サイトでは `site/src/plugins/remark-mermaid.mjs` が
  `<pre class="mermaid">` にし、`site/src/scripts/mermaid-client.js` が jsDelivr の Mermaid で描く（このリポジトリで足したもの）。
  各節のサムネイル（`images/00-thumbnail.svg`）は genfig で `00-thumbnail.py` から作る（Web API の絵文字は ⚙️ `2699`）
- SQLite のデータベース（`*.sqlite`）はコミットしない。02 章の 05・06 の受講者は本文の SQL（06 は `init.sql`）で、03・05 章は `npm run db:init` で各自作る

## 用語：章（セクション）と節（レクチャー）

| 用語 | 指すもの | 例 |
|---|---|---|
| **章** | `sections/<NN-section>/` | `01-basics/` |
| **節** | `sections/<NN-section>/<NN-lecture>/` | `01-basics/02-routing/` |

- 節のディレクトリは **その節を終えた時点のプロジェクト** を丸ごと持つ
- 次の節は、前の節のディレクトリをコピーして差分を足して作る（`tools/copy-lecture.sh <前の節> <次の節>`）
- 本文は `LECTURE.md`（`docs: true`）
- 章の直下には README を置かない
- 説明図は `images/` に SVG で置く（`00-thumbnail.svg` を先頭サムネに）。図は genfig で `images/NN-xxx.py` から
  同じ名前の `.svg` を作る

## スキル（サブモジュール）

教材づくりで使うスキルは `.claude/skills/<name>` にサブモジュールで入れている。

| パス | リポジトリ |
|---|---|
| `.claude/skills/genfig` | `seekseep/genfig-skill` |

- clone するときは `git clone --recurse-submodules`、clone 済みなら `git submodule update --init`
- スキルを直すときは、スキルのリポジトリに PR を出してマージし、`git submodule update --remote` で上げてからコミットする

## 本文の書き方（センチネル）

書き方の一覧は handson-builder の `references/conventions.md`。よく使うもの:

- コードの変更は `::diff{file="src/main.js"}` で示す。前の節の同じファイルとの差分を実ファイルから生成する
  （`site/scripts/libs/project-diff.mjs`）。新規ファイルは全行 `+`。本文にコードを手で二重に書かない
  - `::diff` は先頭に「`src/main.js` を変更する」の見出しを自動で付ける（前の節に無ければ「作成する」、
    消したなら「削除する」）。本文に見出しと重なる文は書かない
  - 本文のコマンドが作ったファイルに手で書き足すときは、コマンドの直後のファイルを節の `generated/<file>` に置き、
    `base="generated"` で比べる。コマンドの結果を見せるだけなら `by="command"`
- ページの最後は「この節を終えたときのディレクトリ」見出し → `::tree` → `:::download` ＋ `[...](./project.zip)` → `:::faq`
- 前の節を終えた状態の ZIP は `[...](./start.zip)` で配れる
- よくある質問は `:::faq`、注意は `:::warning` / `:::danger` / `:::notice`
- 「次へ」の見出しやリンクは書かない（Starlight の前へ／次へと重複するため）

## サイト（site/）の開発

パッケージマネージャは **pnpm**（`site/package.json` の `packageManager` で固定）。

```sh
cd site
pnpm install
pnpm run dev      # http://localhost:4321（predev で previews / sync / downloads が走る）
pnpm run build    # 本番ビルド
```

- ZIP・`::tree`・`::diff` は `git ls-files --cached --others --exclude-standard` の結果を使う。
  `.gitignore` 済みのもの（`node_modules/`・`dist/` など）は入らない

## サイトへの公開ルール

- frontmatter に `docs: true` を持つマークダウンだけが `site/scripts/sync-lectures.mjs` に拾われる
- 文章は必ず `sections/` 側に書く。`site/src/content/docs/` は自動生成なので直接編集しない
- 相対リンクは sync スクリプトが自動変換する（他の節 → サイト内 URL、ソースコード → GitHub blob、
  画像 → GitHub raw、`./project.zip` → その節の ZIP、`./start.zip` → 前の節の ZIP）
