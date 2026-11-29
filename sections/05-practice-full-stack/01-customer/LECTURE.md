---
docs: true
title: 顧客の管理
---

# 顧客の管理

![顧客の管理](./images/00-thumbnail.svg)

[顧客管理アプリ（フロントエンド版）](../../04-practice-only-frontend/01-introduction/LECTURE.md) では、データをブラウザの localStorage に保存していました。そのため、データはそのブラウザの中にしかなく、ほかの人と共有できませんでした。

この章では、同じ顧客管理アプリを、[クライアントと Web API の連携](../../03-cooperation/01-overview/LECTURE.md) と同じ形（React のクライアント ＋ Express の Web API ＋ SQLite のデータベース）で作り直します。データがサーバーのデータベースに入るので、同じ Web API を使う人どうしでデータを共有できます。

```mermaid
---
title: 04 章の形
---
graph LR
  subgraph ブラウザ
    Client[クライアント] -->|非同期処理| localStorage
  end
```

```mermaid
---
title: この章の形
---
graph LR
  subgraph ブラウザ
    Client[クライアント]
  end
  subgraph サーバー
    WebAPI[Web API] --> Database[(データベース)]
  end
  Client -->|"fetch（HTTP ＋ JSON）"| WebAPI
```

04 章で `storage.js` の関数を非同期にしておいたのは、この置き換えのためでした。画面のコンポーネントから見ると、呼び出す関数が `storage.js` から `api.js` に変わるだけです。

この章の節では、要望に応えて機能を足していきます。

| 節 | 要望 | 足すもの |
| --- | --- | --- |
| 顧客の管理（この節） | 顧客の連絡先を一覧したい | 顧客の CRUD |
| [機能追加（ノート）](../02-note/LECTURE.md) | 顧客ごとにメモを残したい | ノート |
| [機能追加（組織）](../03-team/LECTURE.md) | 顧客を会社などの組織で分けたい | 組織 |
| [機能追加（権限）](../04-permission/LECTURE.md) | 大事なデータは管理者だけが消せるようにしたい | 利用者と役割 |

## データを考える

04 章と同じく、顧客の名前・メールアドレス・電話番号・住所を管理します。

```mermaid
erDiagram
  customer["顧客"] {
    int id "顧客ID"
    string name "名前"
    string email "メールアドレス"
    string tel "電話番号"
    string address "住所"
  }
```

04 章では ID を `customer-1700000000000` のような文字列で自分で作っていましたが、この章ではデータベースが `1, 2, 3, ...` と番号を振ります（`INTEGER PRIMARY KEY AUTOINCREMENT`）。

## 画面を考える

```mermaid
graph LR
  A[顧客一覧] --> B[顧客詳細]
  A --> C[顧客作成]
```

| 画面名 | パス | コンポーネント | 説明 |
| --- | --- | --- | --- |
| 顧客一覧 | `/` | `CustomerCollection` | 顧客の一覧を表示する |
| 顧客作成 | `/customers/new` | `CustomerCreate` | 顧客を作成する |
| 顧客詳細 | `/customers/:customerId` | `CustomerSingle` | 顧客の詳細を表示し、編集と削除を行う |

## Web API を考える

画面の機能ごとに、使う Web API を決めます。

| 機能 | 画面 | クライアントの関数 | Web API |
| --- | --- | --- | --- |
| 顧客一覧表示 | 顧客一覧 | `getCustomers()` | `GET /customers` |
| 顧客詳細表示 | 顧客詳細 | `getCustomer(id)` | `GET /customers/:id` |
| 顧客作成 | 顧客作成 | `createCustomer(customer)` | `POST /customers` |
| 顧客編集 | 顧客詳細 | `updateCustomer(customer)` | `PUT /customers/:id` |
| 顧客削除 | 顧客詳細 | `deleteCustomer(id)` | `DELETE /customers/:id` |

## プロジェクトを作る

`my-crm` フォルダの中に、`api` と `client` の 2 つのプロジェクトを作ります。手順は [クライアントからのWebAPIの呼び出し](../../03-cooperation/02-call-web-api/LECTURE.md) と [データの取得と表示](../../03-cooperation/03-fetch-and-display/LECTURE.md) と同じです。

```
my-crm
├── api       … Web API（http://localhost:3000）
└── client    … クライアント（http://localhost:5173）
```

### Web API

```powershell
> mkdir my-crm
> cd my-crm
> mkdir api
> cd api
> npm init -y
> npm pkg set type=module
> npm pkg set "scripts.dev=node --watch src/index.js"
> npm pkg set "scripts.start=node src/index.js"
> npm pkg set "scripts.db:init=node db/init.js"
> npm pkg delete scripts.test
> npm install express cors sequelize sqlite3
```

::diff{file="api/package.json" by="command"}

### クライアント

別のターミナルで、`my-crm` のフォルダに戻ってから作ります。

```powershell
> npm create vite@latest client -- --template react
> cd client
> npm install
> npm install react-router-dom
```

::diff{file="client/package.json" by="command"}

`src/App.css`・`src/index.css`・`src/assets/` を消し、`src/main.jsx` から `index.css` を読み込む行を消します。

::diff{file="client/src/main.jsx" base="generated"}

## データベースを用意する

`customer` テーブルを作り、確認用のデータを 2 件入れます。

::diff{file="api/db/init.sql"}

`init.sql` をデータベースに流すスクリプトは、03 章と同じものです。

::diff{file="api/db/init.js"}

```powershell
> npm run db:init
database.sqlite を初期化しました
```

## Web API を作る

### データベースへの接続とモデル

::diff{file="api/src/db.js"}

::diff{file="api/src/models/Customer.js"}

### ルートをファイルに分ける

この章では、組織やノートの Web API も足していきます。すべてを `index.js` に書くと長くなるので、顧客に関するルートは `src/routes/customers.js` に分けます。

03 章のタスクと同じく、`express.Router()` で作ったルーターに顧客のルートを書き、`app.use('/customers', customers)` でアプリにつなげます（[Express のドキュメント](https://expressjs.com/en/guide/routing.html#express-router)）。`customers.js` の中では、`/customers` を省いたパスで書きます。

```mermaid
flowchart LR
  Index["index.js<br>app"] -->|"app.use('/customers', ...)"| Customers["routes/customers.js<br>router"]
  Customers --> R1["get('/') → GET /customers"]
  Customers --> R2["get('/:id') → GET /customers/:id"]
  Customers --> R3["post('/') → POST /customers"]
  Customers --> R4["put('/:id') → PUT /customers/:id"]
  Customers --> R5["delete('/:id') → DELETE /customers/:id"]
```

::diff{file="api/src/routes/customers.js"}

- `readCustomer()` は、リクエストの本文から保存してよい値だけを取り出します。`id` など、利用者に決めさせたくない値が送られてきても、データベースには入りません
- 本文が JSON でないときは `req.body` が `undefined` になるので、`readCustomer(body = {})` で空のオブジェクトとして扱います
- 名前が空なら `400` を返します
- それ以外は [データの作成と更新と削除](../../03-cooperation/04-create-update-delete/LECTURE.md) のタスクと同じ形です

::diff{file="api/src/index.js"}

- CORS（`http://localhost:5173` だけを許可）、本文の JSON を読む `express.json()`、見つからないときの `404`、エラーのミドルウェアは、[データの作成と更新と削除](../../03-cooperation/04-create-update-delete/LECTURE.md) の `index.js` と同じです
- ルートは `routes/` のルーターに分けたので、`index.js` にはアプリ全体の設定と、ルーターをつなげる `app.use()` だけが残ります

### 動作確認

```powershell
> npm run dev
```

<http://localhost:3000/customers> を開き、2 件の顧客が JSON で表示されることを確かめます。

## クライアントを作る

### Web API を呼び出す関数

04 章の `storage.js` に当たるファイルです。関数の名前と引数を 04 章とそろえているので、画面からの使い方はほとんど同じです。

::diff{file="client/src/api.js"}

- `sendJson()` は、JSON を送る `POST` と `PUT` で共通の処理です。03 章では関数ごとに書いていた `headers` と `body` をまとめました

### 画面

::diff{file="client/src/App.jsx"}

::diff{file="client/src/routes/CustomerCollection.jsx"}

::diff{file="client/src/routes/CustomerCreate.jsx"}

- 作成に成功すると、Web API が返した顧客の `id` で詳細の画面に移ります

::diff{file="client/src/routes/CustomerSingle.jsx"}

04 章の画面との違いは次のとおりです。

| | 04 章（localStorage） | この節（Web API） |
| --- | --- | --- |
| データを読み書きする関数 | `storage.js` | `api.js` |
| ID | クライアントが作る文字列 | データベースが振る番号 |
| 入力の確認 | 無し | Web API が確かめて `400` を返す |
| 見つからないとき | 関数がエラーを投げる | Web API が `404` を返し、`api.js` がエラーを投げる |
| データの置き場所 | そのブラウザの中だけ | サーバーのデータベース |

## 動作確認

`api` と `client` の両方で `npm run dev` を実行し、<http://localhost:5173/> を開いて確かめます。

- 顧客一覧に 2 件の顧客が表示される
- 顧客を作成すると、作成した顧客の詳細が表示される
- 名前を空にして作成・保存すると、エラーのメッセージが表示される
- 顧客を編集して保存し、一覧に戻ると変わっている
- 顧客を削除すると一覧に戻り、一覧から消えている

### ほかのブラウザから見る

04 章では、別のブラウザ（Chrome と Edge など）で開くとデータは共有されませんでした。いまは、別のブラウザで <http://localhost:5173/> を開いても同じ顧客が表示されます。データがブラウザではなく、Web API の先のデータベースにあるからです。

## まとめ

- 04 章の `storage.js` を、Web API を呼び出す `api.js` に置き換えた
- 顧客のルートを `routes/customers.js` のルーターに分け、`app.use()` でつないだ
- 入力の確認と ID の採番は、Web API とデータベースが受け持つ

## この節を終えたときのディレクトリ

::tree

:::download
[この節を終えたときのファイル](./project.zip)
:::

:::faq

### 一覧が「エラーが発生しました: Failed to fetch」になります

Web API が起動していないか、CORS で止められています。`api` のターミナルで `npm run dev` が動いているか、`index.js` の `cors()` の `origin` が `http://localhost:5173` になっているかを確かめてください。

### 04 章で作った localStorage のデータを移せますか？

この章では移しません。どうしても移したいときは、04 章のアプリを開いた状態で開発者ツールのコンソールから `JSON.parse(localStorage.getItem('customers'))` で取り出し、`fetch` で `POST /customers` に 1 件ずつ送る方法があります。

### `api` と `client` を 1 つのコマンドで起動できませんか？

`concurrently` などのパッケージを使うと、1 つのターミナルで両方を起動できます。この教材では、どちらのサーバーのログなのかが分かりやすいように、ターミナルを分けています。

:::
