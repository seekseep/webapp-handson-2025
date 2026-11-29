---
docs: true
title: データの作成と更新と削除
---

# データの作成と更新と削除

![データの作成と更新と削除](./images/00-thumbnail.svg)

この節では、タスクの作成・更新・削除を作ります。Web API には `POST`・`PUT`・`DELETE` のルートを足し、クライアントからは `fetch` で JSON を送ります。

前の節を終えていない人は、ここから始められます。`api` で `npm install` と `npm run db:init`、`client` で `npm install` を実行してから始めてください。

:::download
[この節を始めるときのファイル](./start.zip)
:::

この節を終えると、CRUD のすべてがそろいます。

| 操作 | 画面 | クライアントの関数 | Web API |
| --- | --- | --- | --- |
| 一覧の取得 | タスク一覧 | `getTasks()` | `GET /tasks` |
| 1 件の取得 | タスク詳細 | `getTask(id)` | `GET /tasks/:id` |
| 🆕 作成 | 🆕 タスク作成 | 🆕 `createTask(task)` | 🆕 `POST /tasks` |
| 🆕 更新 | タスク詳細 | 🆕 `updateTask(task)` | 🆕 `PUT /tasks/:id` |
| 🆕 削除 | タスク詳細 | 🆕 `deleteTask(id)` | 🆕 `DELETE /tasks/:id` |

## Web API に作成・更新・削除を足す

作成と更新では、リクエストの本文で JSON を受け取ります。Express は、そのままでは本文を読みません。`api/src/index.js` に `express.json()` を足して、本文の JSON を `req.body` に入れるようにします。

::diff{file="api/src/index.js"}

- `express.json()` は、`Content-Type: application/json` のリクエストの本文を読みます。ルーターをつなげるより **前** に書きます
- 本文が JSON として読めなかったとき（書き方の誤りなど）は、`express.json()` が `err.status` が `400` のエラーにします。エラーのミドルウェアで、`400` 番台のエラーはそのステータスコードとメッセージを返すようにします

`api/src/routes/tasks.js` に 3 つのルートを足します。

::diff{file="api/src/routes/tasks.js"}

### 作成（`POST /tasks`）

```mermaid
sequenceDiagram
  participant Client as クライアント
  participant API as Web API
  participant DB as データベース

  Client->>API: POST /tasks<br>{"title":"本を返す","description":"図書館へ"}
  API->>API: タイトルが空でないか確かめる
  API->>DB: INSERT INTO task ...
  DB-->>API: 作成した行（id が決まる）
  API-->>Client: 201 Created<br>{"id":4,"title":"本を返す",...}
```

- `req.body` に、`express.json()` が JavaScript の値に戻した本文が入っています。本文が JSON でないとき（`Content-Type` が違う、本文が無い）は `undefined` になるので、`req.body ?? {}` で空のオブジェクトとして扱います
- `String(body.title ?? '').trim()` で、`title` が無いときも空文字として扱い、前後の空白を取り除きます
- タイトルが空なら、データベースに入れる前に `400` とメッセージを返します。**入力の確認は Web API で必ず行います**。クライアントの画面を通さずに、直接 Web API にリクエストを送ることもできるからです
- `Task.create()` で行を作ります。ID はデータベースが決めるので、作成したタスク（ID 入り）をそのまま返します。作成したときのステータスコードは `201` です

### 更新（`PUT /tasks/:id`）

- まず `findByPk` で対象を探し、無ければ `404` を返します
- 入力の確認は作成と同じです
- `task.update()` で値を書き換えて保存し、更新後のタスクを返します

### 削除（`DELETE /tasks/:id`）

- 対象が無ければ `404` を返します
- `task.destroy()` で削除します
- 返す内容が無いので、`res.status(204).end()` で本文の無い `204 No Content` を返します

### 動作確認

`POST`・`PUT`・`DELETE` はブラウザのアドレスバーからは送れないので、開発者ツールのコンソールから `fetch` で送ってみます。CORS で許可しているオリジンから送るために、クライアントの画面 <http://localhost:5173/> を開いた状態でコンソールに入力してください。

作成します。

```js
const response = await fetch('http://localhost:3000/tasks', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ title: '本を返す', description: '図書館へ' }),
})
console.log(response.status, await response.json())
```

`201` と、`id` の入ったタスクが表示されます。表示された `id` を使って、更新と削除も試します（例では `4`）。

```js
const response = await fetch('http://localhost:3000/tasks/4', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ title: '本を返す', description: '図書館へ', done: true }),
})
console.log(response.status, await response.json())
```

```js
const response = await fetch('http://localhost:3000/tasks/4', { method: 'DELETE' })
console.log(response.status)
```

タイトルを空にして送ると `400` と `{ message: 'タイトルを入力してください' }` が返ることも確かめましょう。

### プリフライトリクエスト

Network を見ると、`POST` や `PUT` の前に `OPTIONS` というリクエストが送られていることに気づきます。

```mermaid
sequenceDiagram
  participant Browser as ブラウザ<br>（http://localhost:5173）
  participant API as Web API<br>（http://localhost:3000）

  Browser->>API: OPTIONS /tasks/4<br>Access-Control-Request-Method: PUT<br>Access-Control-Request-Headers: content-type
  API-->>Browser: 204 No Content<br>Access-Control-Allow-Methods: GET,HEAD,PUT,PATCH,POST,DELETE<br>Access-Control-Allow-Headers: content-type
  Browser->>API: PUT /tasks/4（本当のリクエスト）
  API-->>Browser: 200 OK
```

JSON を送るリクエスト（`Content-Type: application/json`）や、`PUT`・`DELETE` のリクエストは、データを書き換える可能性があります。そこでブラウザは、本当のリクエストを送る前に「このメソッドとヘッダーで送ってよいか」を `OPTIONS` で問い合わせます。これを **プリフライトリクエスト** と呼びます。

`app.use(cors(...))` で付けた `cors` のミドルウェアは、この問い合わせ（`OPTIONS`）にも自動で答え、ルートまで進ませずに `204` を返します。許可するメソッドを変えたいときは `methods`、ヘッダーを変えたいときは `allowedHeaders` を指定します。`allowedHeaders` を指定しないときは、ブラウザが問い合わせてきたヘッダー（`Access-Control-Request-Headers`）をそのまま許可します（[cors のドキュメント](https://expressjs.com/en/resources/middleware/cors.html)）。

## クライアントから作成・更新・削除する

ここからは `client` のフォルダで作業します。

### Web API を呼び出す関数

`src/api.js` に、作成・更新・削除の関数を足します。

::diff{file="client/src/api.js"}

- `request()` に、`fetch` の第 2 引数（`options`）を渡せるようにしました
- `method` で HTTP メソッドを指定します。省略すると `GET` です
- JSON を送るときは、`headers` で `'Content-Type': 'application/json'` を付け、`body` に `JSON.stringify()` した文字列を入れます。`Content-Type` を付けないと、Web API は本文を JSON として読めません
- 削除の `204 No Content` には本文が無いので、`response.json()` を呼ぶとエラーになります。`204` のときは `null` を返すようにしています

### 画面とパス

タスク作成の画面を足します。

| パス | コンポーネント | 画面名 |
| --- | --- | --- |
| `/` | `TaskCollection` | タスク一覧 |
| 🆕 `/tasks/new` | `TaskCreate` | タスク作成 |
| `/tasks/:taskId` | `TaskSingle` | タスク詳細・編集・削除 |

::diff{file="client/src/App.jsx"}

### タスク作成

::diff{file="client/src/routes/TaskCreate.jsx"}

- フォームの書き方は [フォーム](../../01-react-basic/04-form/LECTURE.md) と同じです
- `createTask()` は、Web API が返した作成済みのタスクを返します。その `id` を使って、作成したタスクの詳細の画面に移ります
- `saving` が `true` の間はボタンを押せないようにして、二重に送信するのを防ぎます
- タイトルが空のときは Web API が `400` を返し、`api.js` がそのメッセージでエラーを投げるので、「エラーが発生しました: タイトルを入力してください」と表示されます

一覧から作成の画面に移れるようにします。

::diff{file="client/src/routes/TaskCollection.jsx"}

### タスクの更新と削除

詳細の画面を、編集できるフォームに変えます。

::diff{file="client/src/routes/TaskSingle.jsx"}

- 入力欄の値は `task` の状態にそのまま入れます。この時点では、まだデータベースは変わっていません（画面の写しを書き換えているだけです）
- 「保存」を押すと `updateTask(task)` で Web API に送り、返ってきた更新後のタスクで `task` を置き換えます。データベースに保存された値を画面に出すためです
- 「削除」は `confirm()` で確認してから `deleteTask()` を呼び、成功したら一覧に戻ります
- チェックボックスは `value` ではなく `checked` と `event.target.checked` を使います

```mermaid
sequenceDiagram
  actor User as 利用者
  participant Client as クライアント
  participant API as Web API
  participant DB as データベース

  User->>Client: タイトルを入力する
  Client->>Client: setTask で画面の写しを書き換える
  User->>Client: 「保存」を押す
  Client->>API: PUT /tasks/1
  API->>DB: UPDATE task SET ...
  API-->>Client: 200 OK（更新後のタスク）
  Client->>Client: setTask(updated)
```

## 動作確認

Web API とクライアントの両方を起動して、<http://localhost:5173/> で次のことを確かめます。

- 「新規作成」からタスクを作成すると、作成したタスクの詳細が表示される
- タイトルを空にして作成すると、エラーのメッセージが表示される
- 詳細でタイトル・メモ・完了を変えて「保存」し、一覧に戻ると変更が反映されている
- 「削除」で削除すると一覧に戻り、一覧から消えている
- ブラウザを再読み込みしても、Web API を再起動しても、データが残っている（データベースに保存されている）

SQLiteBrowser などで `database.sqlite` を開き、画面の操作が `task` テーブルに反映されていることも確かめてみましょう。

## まとめ

この章では、クライアント・Web API・データベースをつないで、CRUD のそろった Web アプリケーションを作りました。

```mermaid
flowchart LR
  subgraph client["client（React）"]
    Screen["画面<br>state は写し"] --> ApiJs["api.js<br>fetch"]
  end
  subgraph api["api（Express）"]
    Routes["ルート<br>入力の確認"] --> Model["Task モデル<br>Sequelize"]
  end
  DB[("database.sqlite<br>本物のデータ")]

  ApiJs -->|"HTTP ＋ JSON<br>CORS"| Routes
  Model -->|SQL| DB
```

- 作成は `POST`、更新は `PUT`、削除は `DELETE` で、JSON を送るときは `Content-Type` と `JSON.stringify()` を使う
- 入力の確認は Web API で必ず行い、問題があれば `400` とメッセージを返す
- クライアントは Web API の結果（ステータスコードと本文）を見て、成功・失敗を表示する
- 画面の state は写しなので、保存したら Web API が返した値で置き換える

次の章では、[顧客管理アプリ（フロントエンド版）](../../04-practice-only-frontend/01-introduction/LECTURE.md) で localStorage に保存していた部分を、この章と同じ形の Web API とデータベースに置き換えた完全版を作ります。

## この節を終えたときのディレクトリ

::tree

:::download
[この節を終えたときのファイル](./project.zip)
:::

:::faq

### 作成・更新をすると「エラーが発生しました: Unexpected end of JSON input」と出ます

Web API が本文の無いレスポンスを返したのに、`response.json()` を呼んでいる可能性があります。`api.js` の `204` の確認を書き忘れていないかを確かめてください。

### `PUT` と `PATCH` は何が違うのですか？

`PUT` は「この内容で置き換える」、`PATCH` は「この部分だけ変える」という意味で使い分けるのが一般的です。この節の `PUT /tasks/:id` は、タイトル・メモ・完了をすべて送って置き換えています。完了だけを切り替える Web API を作るなら、`PATCH` を使うのが自然です。

### 一覧の画面で、チェックボックスで完了を切り替えられるようにしたいです

一覧の各行にチェックボックスを置き、変更されたら `updateTask({ ...task, done: event.target.checked })` を呼んでから、一覧を読み込み直す（`load()` を呼ぶ）と作れます。練習としてやってみてください。

:::
