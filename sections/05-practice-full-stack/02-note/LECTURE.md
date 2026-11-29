---
docs: true
title: 機能追加（ノート）
---

# 機能追加（ノート）

![機能追加（ノート）](./images/00-thumbnail.svg)

顧客管理アプリを友人に見せたところ、次のような要望をもらいました。

> 顧客ごとに、打ち合わせの内容などのメモを残したい

この要望に応えるために、顧客ごとにノートを書けるようにします。

前の節を終えていない人は、ここから始められます。`api` で `npm install` と `npm run db:init`、`client` で `npm install` を実行してから始めてください。

:::download
[この節を始めるときのファイル](./start.zip)
:::

## データを考える

1 人の顧客に、たくさんのノートが付きます（1 対多）。ノートには、どの顧客のノートかを表す `customerId` を持たせます。

```mermaid
erDiagram
  customer["顧客"] {
    int id "顧客ID"
    string name "名前"
    string email "メールアドレス"
    string tel "電話番号"
    string address "住所"
  }

  note["🆕 ノート"] {
    int id "ノートID"
    string body "本文"
    string createdAt "書いた日時"
    int customerId "顧客ID"
  }

  customer ||--o{ note : "1対多"
```

## 機能と Web API を考える

ノートは顧客の詳細の画面の中に表示し、その場で追加・削除できるようにします。

```mermaid
graph LR
  A[顧客一覧] --> B["顧客詳細<br>🆕 ノートの一覧・追加・削除"]
  A --> C[顧客作成]
```

| 機能 | クライアントの関数 | Web API |
| --- | --- | --- |
| 🆕 顧客のノート一覧表示 | `getNotes(customerId)` | `GET /customers/:id/notes` |
| 🆕 ノート作成 | `createNote(customerId, note)` | `POST /customers/:id/notes` |
| 🆕 ノート削除 | `deleteNote(id)` | `DELETE /notes/:id` |

「ある顧客のノート」の一覧と作成は、`/customers/:id/notes` のように顧客のパスの下に置きます。どの顧客のノートかがパスから分かります。一方、削除は ID だけでノートが決まるので、`/notes/:id` にします。

## データベースを変える

`note` テーブルを足します。

::diff{file="api/db/init.sql"}

- `customer_id INTEGER NOT NULL REFERENCES customer(id)` は **外部キー** です。`customer` テーブルに無い ID を入れようとすると、データベースがエラーにします
- `ON DELETE CASCADE` は、顧客を削除したときに、その顧客のノートも一緒に削除するという指定です。持ち主のいないノートが残らないようにします
- `DROP TABLE` は、外部キーで参照している側（`note`）から先に消します
- 日時は `2025-04-01T10:00:00.000Z` のような ISO 8601 の文字列で持ちます。JavaScript の `new Date()` でそのまま読めます

データベースを作り直します。**それまでに入れたデータは消えて、`init.sql` の状態に戻ります。**

```powershell
> npm run db:init
```

:::notice
Sequelize は SQLite の外部キーを有効にして（`PRAGMA foreign_keys = ON`）接続します。`sqlite3` コマンドで直接データを消すときは、外部キーが有効になっていないことがあるので注意してください。
:::

## Web API を作る

### モデル

::diff{file="api/src/models/Note.js"}

- データベースの列は `customer_id`・`created_at` のように `_` でつなぎ、JavaScript では `customerId`・`createdAt` のようにつなげて書くのが一般的です。`field` で、どの列に対応するかを指定します。JSON にも `customerId` の名前で出ます

モデルどうしの関係（アソシエーション）は、`models/index.js` にまとめて書きます。

::diff{file="api/src/models/index.js"}

- `hasMany` は「1 人の顧客がたくさんのノートを持つ」、`belongsTo` は「ノートは 1 人の顧客に属する」を表します（[ORMの利用](../../02-express-basic/06-web-api-with-orm/LECTURE.md) の会社と部署と同じ形です）
- これからは、モデルを使うファイルは `models/index.js` から読み込みます。関係を書いたファイルが必ず読み込まれるようにするためです

### ルート

顧客のルートに、ノートの一覧と作成を足します。

::diff{file="api/src/routes/customers.js"}

- どちらも、まず顧客が存在するかを確かめ、無ければ `404` を返します
- 一覧は `where: { customerId: customer.id }` でその顧客のノートだけを取り出し、新しい順（`createdAt` の降順）に並べます
- 書いた日時は Web API で決めます。クライアントから送られてきた値は使いません

ノートの削除は `routes/notes.js` に書きます。ノートは顧客の下ではなく `/notes/:id` で指すので、別のルーターにします。

::diff{file="api/src/routes/notes.js"}

`index.js` で、ノートのルーターを `/notes` につなげます。

::diff{file="api/src/index.js"}

### 動作確認

ブラウザで <http://localhost:3000/customers/1/notes> を開き、2 件のノートが新しい順に表示されることを確かめます。<http://localhost:3000/customers/99/notes> は `404` になります。

## クライアントを作る

### Web API を呼び出す関数

::diff{file="client/src/api.js"}

### ノートの部品

ノートの一覧と追加のフォームは、顧客詳細の画面の中に置く **部品**（コンポーネント）として作ります。画面（`routes/`）ではない部品は `src/components/` に置きます。

::diff{file="client/src/components/CustomerNotes.jsx"}

- `customerId` を props で受け取り（[コンポーネント](../../01-react-basic/03-component/LECTURE.md)）、その顧客のノートを読み込みます
- 追加・削除に成功したら、`load()` で Web API から一覧を読み込み直します。画面の state を自分で書き換えるより、データベースの本物を取り直すほうが、表示と保存された内容がずれません
- `new Date(note.createdAt).toLocaleString()` で、日時をブラウザの地域の形式（日本なら `2025/4/1 19:00:00`）で表示します

### 顧客詳細に置く

::diff{file="client/src/routes/CustomerSingle.jsx"}

顧客を読み込めたあと（`customer` が入ってから）に、ノートの部品を表示します。

## 動作確認

`api` と `client` の両方を起動して、次のことを確かめます。

- 山田太郎の詳細に、2 件のノートが新しい順に表示される
- ノートを追加すると、一覧のいちばん上に表示される
- 本文を空にして追加すると、エラーのメッセージが表示される
- ノートを削除すると、一覧から消える
- ノートのある顧客を削除してから SQLiteBrowser などで `note` テーブルを見ると、その顧客のノートも消えている（`ON DELETE CASCADE`）

## 追加課題

- ノートを編集できるようにしてみましょう。Web API に `PUT /notes/:id` を足し、`CustomerNotes` の各ノートに編集のフォームを出します
- 04 章の [機能追加（ノート）](../../04-practice-only-frontend/04-note/LECTURE.md) のように、ノートの一覧・詳細・作成を別の画面に分ける作り方も考えてみましょう。この節のように 1 つの画面にまとめる場合と比べて、どちらが使いやすいでしょうか

## この節を終えたときのディレクトリ

::tree

:::download
[この節を終えたときのファイル](./project.zip)
:::

:::faq

### `SQLITE_ERROR: no such table: note` と出ます

`init.sql` を変えたあとに、データベースを作り直していません。`api` のフォルダで `npm run db:init` を実行してください。

### データを消さずにテーブルを足すことはできないのですか？

`CREATE TABLE note (...)` だけを実行すれば、ほかのテーブルのデータは残ります。実際のアプリでは、データベースの変更を「マイグレーション」というファイルに 1 つずつ書いて、順番に当てていくのが一般的です。この教材では手順を簡単にするために、毎回 `init.sql` で作り直しています。

### 顧客を削除したらノートも消えるのは困りませんか？

困る場合もあります。そのときは `ON DELETE CASCADE` の代わりに、ノートがある顧客は削除できないようにする（Web API で `409` などのエラーを返す）、削除する代わりに「削除済み」の印を付ける、といった方法があります。どうするのがよいかは、アプリの使われ方で決めます。

:::
