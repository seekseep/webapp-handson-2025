---
docs: true
title: 機能追加（組織）
---

# 機能追加（組織）

![機能追加（組織）](./images/00-thumbnail.svg)

ノートを書けるようになったアプリを見せたところ、次のような意見をもらいました。

> 顧客は会社などの組織に属しているから、組織で分けたい。組織ごとに顧客を一覧したい。

[04 章の 機能追加（組織）](../../04-practice-only-frontend/03-team/LECTURE.md) と同じ要望です。この節では、組織（`team`）をデータベースのテーブルとして足し、顧客を組織に所属させます。

前の節を終えていない人は、ここから始められます。`api` で `npm install` と `npm run db:init`、`client` で `npm install` を実行してから始めてください。

:::download
[この節を始めるときのファイル](./start.zip)
:::

## データを考える

1 つの組織に、たくさんの顧客が所属します。04 章と違い、この節では **どの組織にも所属しない顧客** も認めます（個人のお客さんなど）。そのため、顧客の `teamId` は空（`null`）でもよいことにします。

```mermaid
erDiagram
  team["🆕 組織"] {
    int id "組織ID"
    string name "名前"
  }

  customer["顧客"] {
    int id "顧客ID"
    string name "名前"
    string email "メールアドレス"
    string tel "電話番号"
    string address "住所"
    int teamId "🆕 組織ID（無くてもよい）"
  }

  note["ノート"] {
    int id "ノートID"
    string body "本文"
    string createdAt "書いた日時"
    int customerId "顧客ID"
  }

  team |o--o{ customer : "0か1対多"
  customer ||--o{ note : "1対多"
```

## 画面を考える

上に「顧客一覧」と「組織一覧」を切り替えるリンク（ナビゲーション）を置きます。

```mermaid
graph LR
  Nav{{ナビゲーション}} --> A[顧客一覧]
  Nav --> T[🆕 組織一覧]
  A --> B["顧客詳細<br>🆕 組織を選ぶ"]
  A --> C["顧客作成<br>🆕 組織を選ぶ"]
  T --> TS["🆕 組織詳細<br>所属する顧客の一覧"]
  T --> TC[🆕 組織作成]
  TS --> B
```

| 画面名 | パス | コンポーネント |
| --- | --- | --- |
| 顧客一覧 | `/` | `CustomerCollection` |
| 顧客作成 | `/customers/new` | `CustomerCreate` |
| 顧客詳細 | `/customers/:customerId` | `CustomerSingle` |
| 🆕 組織一覧 | `/teams` | `TeamCollection` |
| 🆕 組織作成 | `/teams/new` | `TeamCreate` |
| 🆕 組織詳細 | `/teams/:teamId` | `TeamSingle` |

04 章では顧客の画面を `/:teamId/customers/...` のように組織の下に置きましたが、この節では組織に所属しない顧客もいるので、顧客の画面のパスは変えずに組織の画面を足します。

## Web API を考える

| 機能 | クライアントの関数 | Web API |
| --- | --- | --- |
| 🆕 組織一覧表示 | `getTeams()` | `GET /teams` |
| 🆕 組織詳細表示（所属する顧客を含む） | `getTeam(id)` | `GET /teams/:id` |
| 🆕 組織作成 | `createTeam(team)` | `POST /teams` |
| 🆕 組織編集 | `updateTeam(team)` | `PUT /teams/:id` |
| 🆕 組織削除 | `deleteTeam(id)` | `DELETE /teams/:id` |
| 顧客一覧表示（🆕 組織名を含む） | `getCustomers()` | `GET /customers` |
| 顧客作成・編集（🆕 組織を指定できる） | `createCustomer()`・`updateCustomer()` | `POST /customers`・`PUT /customers/:id` |

## データベースを変える

::diff{file="api/db/init.sql"}

- `team_id INTEGER REFERENCES team(id)` には `NOT NULL` を付けていないので、空（`NULL`）を入れられます
- `ON DELETE SET NULL` は、組織を削除したときに、所属していた顧客の `team_id` を `NULL`（所属なし）にするという指定です。ノートの `ON DELETE CASCADE`（一緒に消す）とは違い、顧客は残ります
- `customer` が `team` を参照するので、`team` を先に作ります

```powershell
> npm run db:init
```

## Web API を作る

### モデル

::diff{file="api/src/models/Team.js"}

::diff{file="api/src/models/Customer.js"}

::diff{file="api/src/models/index.js"}

### 顧客のルート

::diff{file="api/src/routes/customers.js"}

- `readCustomer()` で `teamId` も受け取ります。画面の「所属なし」は空文字（`''`）で送られてくるので、`null` にします
- `validateCustomer()` に入力の確認をまとめました。`teamId` が指定されていれば、その組織が本当にあるかを確かめます。無ければ `400` にします
- 一覧と詳細では `include: 'team'` で、所属する組織も一緒に取り出します。Sequelize が `team` テーブルとの `JOIN` の SQL を作り、結果は次のような形になります

```json
{
  "id": 1,
  "name": "山田太郎",
  "teamId": 1,
  "team": { "id": 1, "name": "東京商事" }
}
```

### 組織のルート

::diff{file="api/src/routes/teams.js"}

- 組織の詳細では `include: 'customers'` で、所属する顧客の一覧も一緒に返します
- 削除するときは、所属している顧客の `team_id` をデータベースが `NULL` にします（`ON DELETE SET NULL`）

`index.js` で、組織のルーターを `/teams` につなげます。

::diff{file="api/src/index.js"}

### 動作確認

| URL | 結果 |
| --- | --- |
| <http://localhost:3000/customers> | 顧客ごとに `team` が付いている（鈴木一郎は `null`） |
| <http://localhost:3000/teams> | 2 つの組織 |
| <http://localhost:3000/teams/1> | 東京商事と、所属する顧客（`customers`） |

## クライアントを作る

### Web API を呼び出す関数

::diff{file="client/src/api.js"}

### ナビゲーションと画面

::diff{file="client/src/App.jsx"}

- `<Routes>` の外に書いた `<nav>` は、どの画面でも表示されます

::diff{file="client/src/routes/TeamCollection.jsx"}

::diff{file="client/src/routes/TeamCreate.jsx"}

::diff{file="client/src/routes/TeamSingle.jsx"}

- 組織の詳細では、Web API が一緒に返した `team.customers` を一覧にし、顧客の詳細へのリンクにします
- 更新（`PUT`）の結果には所属する顧客が入っていないので、名前だけを置き換えています

### 組織を選ぶ部品

顧客の作成と編集の両方で組織を選ぶので、選ぶ部品を 1 つ作って両方で使います。

::diff{file="client/src/components/TeamSelect.jsx"}

- 組織の一覧を Web API から読み込み、`<select>` の選択肢にします
- 先頭の「所属なし」の値は空文字です。`value ?? ''` で、`teamId` が `null` のときも「所属なし」を選んだ状態にします
- 選ばれた値は `onChange` で親に渡します。値を持つのは親（`CustomerCreate`・`CustomerSingle`）です

::diff{file="client/src/routes/CustomerCreate.jsx"}

::diff{file="client/src/routes/CustomerSingle.jsx"}

### 顧客一覧に組織名を出す

::diff{file="client/src/routes/CustomerCollection.jsx"}

## 動作確認

`api` と `client` の両方を起動して、次のことを確かめます。

- 顧客一覧に、それぞれの顧客の組織名（または「所属なし」）が表示される
- 組織を作成・編集・削除できる
- 顧客の作成・編集で組織を選ぶと、顧客一覧と組織詳細に反映される
- 組織を削除すると、所属していた顧客は「所属なし」になる（顧客は消えない）

## 追加課題

- 組織詳細の画面に「この組織に顧客を追加」のリンクを置き、顧客作成の画面で最初からその組織を選んだ状態にしてみましょう（ヒント: `/customers/new?teamId=1` のようなクエリ文字列と、React Router の `useSearchParams`）
- 顧客一覧で組織をしぼり込めるようにしてみましょう。Web API は `GET /customers?teamId=1` のようにクエリ文字列で受け取り、`req.query.teamId` で読めます

## この節を終えたときのディレクトリ

::tree

:::download
[この節を終えたときのファイル](./project.zip)
:::

:::faq

### 顧客一覧で `customer.team.name` を読むとエラーになります

所属なしの顧客は `team` が `null` です。`customer.team ? customer.team.name : '所属なし'` のように、`null` のときの表示を分けてください。

### 04 章のように、組織を選んでから顧客を一覧するほうが分かりやすくないですか？

どちらの作り方もあります。いつも組織の単位で仕事をするなら、04 章のように組織の下に顧客の画面を置くほうが迷いません。この節では、組織に所属しない顧客も扱えるようにしたので、顧客の画面を組織から独立させました。データの形（`teamId` が必須か、空でもよいか）が、画面の形にも影響することに注目してください。

:::
