---
docs: true
title: データの取得と表示
---

# データの取得と表示

![データの取得と表示](./images/00-thumbnail.svg)

この節では、Web API がデータベース（SQLite）からタスクを取り出して返すようにします。クライアントには一覧と詳細の 2 つの画面を作り、Web API から受け取ったデータを表示します。

あわせて、通信には時間がかかることや、失敗することがあることを考えて、「読み込み中」と「エラー」を表示します。

前の節を終えていない人は、ここから始められます。

:::download
[この節を始めるときのファイル](./start.zip)
:::

```mermaid
flowchart LR
  subgraph client
    Collection["タスク一覧<br>/"]
    Single["タスク詳細<br>/tasks/:taskId"]
  end
  subgraph api
    List["GET /tasks"]
    Get["GET /tasks/:id"]
  end
  DB[("database.sqlite")]

  Collection -->|fetch| List
  Single -->|fetch| Get
  List --> DB
  Get --> DB
```

## データベースを用意する

### パッケージを入れる

`api` のフォルダで、Sequelize と SQLite のパッケージを入れます。[ORMの利用](../../02-express-basic/06-web-api-with-orm/LECTURE.md) で使ったものと同じです。

```powershell
> cd api
> npm install sequelize sqlite3
> npm pkg set "scripts.db:init=node db/init.js"
```

`db:init` は、このあと作るデータベースの初期化のスクリプトを動かすコマンドです。

::diff{file="api/package.json" by="command"}

### テーブルとデータ

`task` テーブルを作り、最初のデータを入れる SQL を書きます。

::diff{file="api/db/init.sql"}

- 最初の `DROP TABLE IF EXISTS` で、すでにテーブルがあれば消します。何度実行しても同じ状態から始められます
- SQLite には真偽値の型が無いので、`done` は `0`（未完了）と `1`（完了）の整数で持ちます

### 初期化のスクリプト

`init.sql` をデータベースに流すスクリプトです。`sqlite3` コマンドが無い環境でも同じ手順で初期化できるように、Node.js から実行します。

::diff{file="api/db/init.js"}

- `readFileSync` で `init.sql` の中身を文字列として読み込みます
- `db.exec(sql)` は、複数の SQL 文をまとめて実行します

`api` のフォルダで実行します。

```powershell
> npm run db:init
database.sqlite を初期化しました
```

`api/database.sqlite` ができます。[SQLiteBrowser](../../02-express-basic/04-database/LECTURE.md) や `sqlite3` コマンドで開くと、`task` テーブルに 3 件入っていることを確かめられます。

:::notice
`database.sqlite` は各自のパソコンで作るファイルなので、Git には入れません（`.gitignore` に `*.sqlite` を書いています）。データを最初の状態に戻したいときは、もう一度 `npm run db:init` を実行してください。
:::

## Web API からデータベースを読む

### Sequelize の準備

データベースへの接続を作ります。

::diff{file="api/src/db.js"}

- `logging: false` で、実行した SQL をターミナルに出さないようにしています。どんな SQL が実行されているのか見たいときは、この行を消してください

`task` テーブルに対応するモデルを作ります。

::diff{file="api/src/models/Task.js"}

- `DataTypes.BOOLEAN` にしておくと、データベースの `0` / `1` を、JSON では `false` / `true` として返してくれます
- `tableName: 'task'` でテーブル名を、`timestamps: false` で作成日時・更新日時の列を使わないことを指定しています

### 一覧と 1 件の取得

`api/src/index.js` の配列をやめて、モデルからデータを取り出します。1 件を取得する `GET /tasks/:id` も足します。

タスクのルートは、`express.Router()` で作るルーターにまとめて、`api/src/routes/tasks.js` に置きます。[データベースとWebAPIの連携](../../02-express-basic/05-web-api-with-database/LECTURE.md) の会社のルートと同じ形です。

::diff{file="api/src/routes/tasks.js"}

- ルーターの中では、`/tasks` を省いたパスで書きます。`router.get('/', ...)` が `GET /tasks`、`router.get('/:id', ...)` が `GET /tasks/:id` になります
- `Task.findAll()` は `SELECT * FROM task`、`Task.findByPk(id)` は `SELECT * FROM task WHERE id = ?` に当たります
- データベースの読み書きは時間がかかるので、`async` の関数にして `await` で待ちます
- 見つからなかったときは、`404` のステータスコードとメッセージを JSON で返します。クライアントはこのメッセージを画面に出します

`api/src/index.js` では、ルーターを `/tasks` につなげ、見つからないときとエラーのときの処理を足します。

::diff{file="api/src/index.js"}

- `app.use('/tasks', tasks)` で、`/tasks` から始まるリクエストをルーターに渡します
- ルーターの後ろの `app.use((req, res) => ...)` は、どのルートにも当てはまらなかったリクエストに `404` を返します
- 引数が 4 つ（`err, req, res, next`）の関数は、エラーを処理するミドルウェアです。Express 5 では、`async` の関数の中で起きたエラー（データベースを読めなかった、など）が自動でここに届きます。エラーの中身はターミナルに出し、クライアントには `500` とメッセージを JSON で返します

### 動作確認

`npm run dev` で起動し、ブラウザで次の URL を開きます。

| URL | 結果 |
| --- | --- |
| <http://localhost:3000/tasks> | 3 件のタスク（`description` も入っている） |
| <http://localhost:3000/tasks/1> | ID が 1 のタスク |
| <http://localhost:3000/tasks/99> | `{"message":"タスクが見つかりません"}`（開発者ツールの Network でステータスが 404 になっている） |

## クライアントに画面を作る

ここからは `client` のフォルダで作業します。画面を 2 つに分けるので、[ルーティング](../../01-react-basic/06-routing/LECTURE.md) で使った React Router を入れます。

```powershell
> cd client
> npm install react-router-dom
```

::diff{file="client/package.json" by="command"}

### Web API を呼び出す関数をまとめる

画面ごとに `fetch` を書くと、URL やエラーの扱いがあちこちに散らばります。Web API を呼び出す処理は `src/api.js` にまとめ、画面からはこのファイルの関数だけを使うようにします。

::diff{file="client/src/api.js"}

- `API_URL` に Web API の場所を 1 か所だけ書きます
- `request()` は、すべての呼び出しで共通の処理です。画面ごとの関数（`getTasks()`・`getTask()`）はこれを使います

ここで大事なのは `response.ok` の確認です。

`fetch` は、**ステータスコードが 404 や 500 でもエラーになりません**。通信そのものができなかったとき（Web API が止まっている、CORS で止められた、など）だけエラーになります。そのため、`response.ok`（ステータスコードが 200 番台なら `true`）を自分で確かめ、失敗していたら `throw` でエラーにします。

```mermaid
flowchart TD
  Fetch["fetch(...)"] -->|"通信できなかった"| Throw1["エラーになる<br>（TypeError: Failed to fetch）"]
  Fetch -->|"レスポンスが返ってきた"| Ok{"response.ok ?"}
  Ok -->|"true（200 番台）"| Json["response.json() を返す"]
  Ok -->|"false（400・500 番台）"| Throw2["本文の message で<br>エラーを throw する"]
```

`response.json().catch(() => null)` は、本文が JSON でなかったとき（Web API の不具合で HTML が返ってきた、など）にも止まらないようにするためのものです。そのときは `404 Not Found` のようなステータスをメッセージにします。

### 画面とパス

| パス | コンポーネント | 画面名 |
| --- | --- | --- |
| `/` | `TaskCollection` | タスク一覧 |
| `/tasks/:taskId` | `TaskSingle` | タスク詳細 |

名前の付け方は [顧客管理アプリ（フロントエンド版）](../../04-practice-only-frontend/02-customer/LECTURE.md) と同じく、一覧を `*Collection`、1 件を `*Single` にします。

::diff{file="client/src/App.jsx"}

### タスク一覧

::diff{file="client/src/routes/TaskCollection.jsx"}

画面の状態を 3 つ持ちます。

| 状態 | 初期値 | 意味 |
| --- | --- | --- |
| `tasks` | `[]` | Web API から受け取ったタスク |
| `loading` | `false` | Web API の結果を待っている間は `true` |
| `error` | `null` | 失敗したときのエラー |

`load()` の中では、通信の前後でこれらを切り替えます。

```mermaid
stateDiagram-v2
  [*] --> 読み込み中: load() を呼ぶ<br>loading = true
  読み込み中 --> 表示: 成功<br>tasks に入れる
  読み込み中 --> エラー: 失敗<br>error に入れる
  表示 --> [*]: loading = false
  エラー --> [*]: loading = false
```

- `try` の中で `await getTasks()` が `throw` すると、`catch` に移って `setError(error)` が実行されます
- `finally` は成功しても失敗しても実行されるので、ここで `setLoading(false)` にします
- 「タスクがありません」は、読み込みが終わっていて、エラーでもなく、0 件のときだけ出します。読み込み中に出てしまわないように条件を重ねています

### タスク詳細

::diff{file="client/src/routes/TaskSingle.jsx"}

- `useParams()` で、パスの `:taskId` の部分を取り出します
- `useEffect` の第 2 引数を `[params.taskId]` にしているので、別のタスクの詳細に移ったときにも読み込み直します
- `<dl>`（説明リスト）で、項目名（`<dt>`）と値（`<dd>`）を並べています

## 動作確認

Web API（`api` で `npm run dev`）とクライアント（`client` で `npm run dev`）の両方を起動して、<http://localhost:5173/> を開きます。

### 一覧と詳細

- 一覧にタスクが 3 件表示される
- タイトルを押すと詳細が表示され、「タスク一覧に戻る」で戻れる

### 読み込み中

ローカルの通信は一瞬で終わるので、「読み込み中...」はほとんど見えません。開発者ツールの「Network」の「No throttling」を「Slow 4G」などに変えて再読み込みすると、読み込み中の表示を確かめられます。確かめたら「No throttling」に戻してください。

### エラー

- <http://localhost:5173/tasks/99> を開くと「エラーが発生しました: タスクが見つかりません」と表示される（Web API が返した 404 のメッセージ）
- Web API のターミナルで `Ctrl + C` を押して止めてから一覧を再読み込みすると、「エラーが発生しました: Failed to fetch」と表示される（通信そのものができなかった）

確かめたら、Web API をもう一度 `npm run dev` で起動しておきます。

## まとめ

- Web API は Sequelize のモデルを使ってデータベースからデータを取り出し、JSON で返す
- 見つからないときは、404 のステータスコードとメッセージを返す
- クライアントは Web API の呼び出しを `api.js` にまとめる
- `fetch` は 404 や 500 ではエラーにならないので、`response.ok` を確かめる
- 画面は「読み込み中」「エラー」「データ」の 3 つの状態を持ち、それぞれを表示する

次の節では、タスクの作成・更新・削除を作ります。

## この節を終えたときのディレクトリ

::tree

:::download
[この節を終えたときのファイル](./project.zip)
:::

:::faq

### `npm install sqlite3` で「install scripts」の警告が出ました

npm の新しいバージョンでは、パッケージがインストールのときに実行するスクリプトについて警告を出すことがあります。`sqlite3` はこのスクリプトで、パソコンに合わせたプログラム（`node_sqlite3.node`）を用意します。

`npm run db:init` が動けば問題ありません。`Cannot find module ... node_sqlite3.node` のようなエラーで動かないときは、`npm install-scripts approve sqlite3` で `sqlite3` のスクリプトを許可してから、もう一度 `npm install` してください。

### `SQLITE_ERROR: no such table: task` と出ます

Web API は `500` と `{"message":"サーバーでエラーが発生しました"}` を返し、ターミナルにこのエラーが出ます。データベースを初期化していません。`api` のフォルダで `npm run db:init` を実行してください。`database.sqlite` は、`npm run dev` を実行したフォルダ（`api`）からの相対パスで開いています。別のフォルダで起動すると、空のデータベースが新しく作られてしまいます。

### 一覧の Web API が `description` も返しています。一覧で使わない値は返さないほうがよいのでは？

一覧の画面で使わない値まで返すと、通信する量は増えます。データが多いアプリでは、`Task.findAll({ attributes: ['id', 'title', 'done'] })` のように、返す列をしぼることもあります。この節では分かりやすさを優先して、すべての列を返しています。

:::
