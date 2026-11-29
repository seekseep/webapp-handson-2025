---
docs: true
title: Webアプリケーションの概観
---

# Webアプリケーションの概観

![Webアプリケーションの概観](./images/00-thumbnail.svg)

ここまでに、React でクライアント（画面）を作り、Express で Web API を作り、SQLite でデータベースを操作してきました。

この章では、これらをつないで 1 つの Web アプリケーションにします。この節では手を動かす前に、全体がどのようにつながっているのかを確認します。

この節にはプロジェクトはありません。図を見ながら全体の形をつかんでください。

## 3 つの部品

Web アプリケーションは、大きく次の 3 つの部品でできています。

```mermaid
flowchart LR
  subgraph Browser["ブラウザ"]
    Client["クライアント<br>（React）"]
  end

  subgraph Server["サーバー"]
    WebAPI["Web API<br>（Express）"]
    Database[("データベース<br>（SQLite）")]
  end

  Client -->|"HTTP リクエスト"| WebAPI
  WebAPI -->|"HTTP レスポンス（JSON）"| Client
  WebAPI -->|"SQL"| Database
  Database -->|"結果"| WebAPI
```

| 部品 | 動く場所 | 役割 | この教材で使うもの |
| --- | --- | --- | --- |
| クライアント | 利用者のブラウザ | 画面を表示し、利用者の操作を受け取る | React（[01 章](../../01-react-basic/01-setup-project/LECTURE.md)） |
| Web API | サーバー | クライアントからの要求を受け取り、データを読み書きして結果を返す | Express（[02 章](../../02-express-basic/01-setup-project/LECTURE.md)） |
| データベース | サーバー | データを保存する | SQLite（[データベースの用意](../../02-express-basic/04-database/LECTURE.md)） |

それぞれの部品は、直接ほかの部品の中身を触りません。

- クライアントは **HTTP** で Web API に頼みごとをします
- Web API は **SQL** でデータベースに頼みごとをします

クライアントがデータベースに直接つながらないのは、データベースを利用者のブラウザから触れるようにすると、誰でもすべてのデータを読み書きできてしまうからです。Web API が間に入ることで、「どんな操作を許すか」「入力された値が正しいか」をサーバー側で決められます。

## 開発中の構成

開発中は、自分のパソコンの中で 2 つのサーバーを起動します。

```mermaid
flowchart LR
  subgraph PC["自分のパソコン"]
    Browser["ブラウザ"]

    subgraph Vite["Vite の開発サーバー<br>http://localhost:5173"]
      Files["HTML・JavaScript"]
    end

    subgraph Express["Express の Web API<br>http://localhost:3000"]
      Routes["/tasks など"]
    end

    DB[("database.sqlite")]
  end

  Browser -->|"① 画面のファイルを取得"| Vite
  Browser -->|"② データを取得・送信（fetch）"| Express
  Express --> DB
```

1. ブラウザは `http://localhost:5173` から React で書いた画面のファイルを受け取ります
2. 画面の中の JavaScript が、`fetch` を使って `http://localhost:3000` の Web API にデータを頼みます

**画面を配るサーバーと、データを返すサーバーが別** であることに注目してください。ポート番号（`5173` と `3000`）が違うので、ブラウザから見ると 2 つは別のサイトです。このことが次の節の「CORS」につながります。

## リクエストとレスポンスの流れ

タスクの一覧を表示するときに、それぞれの部品の間で何がやりとりされるのかを順番に見てみましょう。

```mermaid
sequenceDiagram
  actor User as 利用者
  participant Client as クライアント<br>（React）
  participant API as Web API<br>（Express）
  participant DB as データベース<br>（SQLite）

  User->>Client: 一覧の画面を開く
  Client->>Client: 「読み込み中...」を表示
  Client->>API: GET /tasks
  API->>DB: SELECT * FROM task
  DB-->>API: 行の一覧
  API-->>Client: 200 OK と JSON
  Client->>Client: 状態（state）に入れて一覧を表示
```

- クライアントはリクエストを送ったあと、レスポンスが返ってくるまで待ちます。待っている間は「読み込み中」を表示します（[非同期処理](../../01-react-basic/05-async/LECTURE.md)）
- Web API はデータベースから取り出した行を JSON にして返します
- クライアントは受け取った JSON を `useState` の状態に入れて、画面に表示します

### 画面のデータは「写し」

データの本当の置き場所はデータベースです。クライアントの状態（state）に入っているのは、ある時点で Web API から受け取った **写し** です。

```mermaid
flowchart LR
  DB[("データベース<br>（本物）")] -->|"GET で受け取る"| State["クライアントの state<br>（写し）"]
  State -->|"POST・PUT・DELETE で頼む"| DB
```

そのため、データを変更するときは「画面の state を書き換えれば終わり」ではありません。Web API に変更を頼み、その結果を受け取って画面を更新します。[顧客管理アプリ（フロントエンド版）](../../04-practice-only-frontend/01-introduction/LECTURE.md) では localStorage が本物の置き場所でしたが、この章からはそれがサーバーのデータベースになります。

## HTTP メソッドと CRUD

データの操作は、作成（Create）・取得（Read）・更新（Update）・削除（Delete）の 4 つにまとめられます。頭文字をとって CRUD と呼びます。

Web API では、操作の種類を **HTTP メソッド** で、操作する対象を **パス** で表すのが一般的です。データベースの SQL とも対応しています。

| 操作 | HTTP メソッド | パス | SQL |
| --- | --- | --- | --- |
| 一覧の取得 | `GET` | `/tasks` | `SELECT * FROM task` |
| 1 件の取得 | `GET` | `/tasks/1` | `SELECT * FROM task WHERE id = 1` |
| 作成 | `POST` | `/tasks` | `INSERT INTO task ...` |
| 更新 | `PUT` | `/tasks/1` | `UPDATE task SET ... WHERE id = 1` |
| 削除 | `DELETE` | `/tasks/1` | `DELETE FROM task WHERE id = 1` |

ブラウザのアドレスバーに URL を入れたときに送られるのは `GET` だけです。`POST`・`PUT`・`DELETE` は、JavaScript の `fetch` などから送ります。

## ステータスコード

レスポンスには、結果を表す 3 桁の数字（ステータスコード）が付きます（[WebAPI](../../02-express-basic/02-webapi/LECTURE.md)）。この章で使うものは次のとおりです。

| コード | 意味 | この章で返す場面 |
| --- | --- | --- |
| `200 OK` | 成功した | 取得・更新に成功した |
| `201 Created` | 作成した | 作成に成功した |
| `204 No Content` | 成功したが、返す本文は無い | 削除に成功した |
| `400 Bad Request` | リクエストの内容がおかしい | タイトルが空のまま作成しようとした |
| `404 Not Found` | 対象が見つからない | 存在しない ID のタスクを取得しようとした |
| `500 Internal Server Error` | サーバーの中でエラーが起きた | プログラムの不具合など |

200 番台は成功、400 番台はクライアント側（リクエスト）の問題、500 番台はサーバー側の問題です。クライアントはこの数字を見て、成功したのか、エラーを表示するのかを決めます。

## JSON でやりとりする

クライアントと Web API の間では、データを JSON の文字列にしてやりとりします。

```mermaid
flowchart LR
  ObjectC["JavaScript の<br>オブジェクト"] -->|"JSON.stringify"| JsonReq["JSON の文字列"]
  JsonReq -->|"リクエストの本文"| API["Web API"]
  API -->|"レスポンスの本文"| JsonRes["JSON の文字列"]
  JsonRes -->|"response.json()"| ObjectR["JavaScript の<br>オブジェクト"]
```

- 送るとき: オブジェクトを `JSON.stringify()` で文字列にして、リクエストの本文（body）に入れます
- 受け取るとき: レスポンスの本文を `response.json()` でオブジェクトに戻します

どちらもブラウザに最初から備わっている標準の機能です。この章では、ライブラリを使わずに `fetch` と `JSON` だけでやりとりを書きます。

## この章で作るもの

この章では、タスク（やること）を管理する小さなアプリ `todo-app` を作ります。

```mermaid
erDiagram
  task["タスク"] {
    int id "ID"
    string title "タイトル"
    string description "メモ"
    boolean done "完了したか"
  }
```

画面は次の 3 つです。

```mermaid
graph LR
  A[タスク一覧] --> B[タスク詳細・編集]
  A --> C[タスク作成]
```

Web API は次の 5 つを用意します。

| メソッド | パス | 内容 |
| --- | --- | --- |
| `GET` | `/tasks` | タスクの一覧を返す |
| `GET` | `/tasks/:id` | タスクを 1 件返す |
| `POST` | `/tasks` | タスクを作成する |
| `PUT` | `/tasks/:id` | タスクを更新する |
| `DELETE` | `/tasks/:id` | タスクを削除する |

1 つのフォルダの中に、Web API（`api`）とクライアント（`client`）の 2 つのプロジェクトを並べます。

```
todo-app
├── api       … Express の Web API（http://localhost:3000）
└── client    … React のクライアント（http://localhost:5173）
```

## この章の流れ

| 節 | 内容 |
| --- | --- |
| [クライアントからのWebAPIの呼び出し](../02-call-web-api/LECTURE.md) | Web API とクライアントのプロジェクトを作り、`fetch` で呼び出す。CORS を設定する |
| [データの取得と表示](../03-fetch-and-display/LECTURE.md) | データベースからタスクを取得し、一覧と詳細の画面に表示する。読み込み中とエラーを表示する |
| [データの作成と更新と削除](../04-create-update-delete/LECTURE.md) | タスクの作成・更新・削除を Web API とクライアントの両方に作る |

## まとめ

- Web アプリケーションは、クライアント・Web API・データベースの 3 つの部品でできている
- クライアントと Web API は HTTP と JSON で、Web API とデータベースは SQL でやりとりする
- 開発中は、画面を配るサーバー（5173）と Web API（3000）の 2 つを起動する
- 画面の state はデータベースの写し。変更は Web API に頼む
- CRUD は HTTP メソッドとパスの組み合わせで表す

:::faq

### クライアントからデータベースに直接つなげば、Web API はいらないのでは？

ブラウザで動くプログラムは、利用者が自由に読んだり書き換えたりできます。データベースに直接つなぐと、接続のための情報もブラウザに渡すことになり、誰でもすべてのデータを読み書きできてしまいます。Web API を間に置くと、許す操作だけを用意し、入力の確認や権限の確認をサーバー側で行えます。

### Web API とクライアントを 1 つのサーバーにまとめることはできないのですか？

できます。本番では、ビルドしたクライアントのファイル（`npm run build` で作られる `dist/`）を Web API と同じサーバーから配ることもよくあります。この教材では、それぞれの役割が分かりやすいように、開発中は別々のサーバーとして起動します。

:::
