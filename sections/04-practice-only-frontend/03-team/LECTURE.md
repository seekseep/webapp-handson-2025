---
docs: true
title: 機能追加（組織）
---

# 機能追加（組織）

![機能追加（組織）](./images/00-thumbnail.svg)

友人にプロトタイプを見せたところ次のような意見をもらいました。

> 顧客は会社とかの組織に属しているからそれで組織を分けたい。組織ごとに顧客を一覧したい。

この要望に対応するために、組織を追加する機能を追加してましょう。

前の節を終えていない人は、ここから始められます。

:::download
[この節を始めるときのファイル](./start.zip)
:::

## データを考える

```mermaid
erDiagram
  customer["顧客"] {
    string id "顧客ID"
    string name "名前"
    string email "メールアドレス"
    string tel "電話番号"
    string address "住所"
    string groupId "組織ID"
  }

  team["組織"] {
    string id "組織ID"
    string name "名前"
  }

  team ||--o{ customer: "1対多"

```

## 機能を考える

| 機能名 | 説明 |
| --- | --- |
| 顧客一覧表示 | 顧客の一覧を表示する |
| 顧客詳細表示 | 顧客の詳細を表示する |
| 顧客作成 | 顧客を作成する |
| 顧客編集 | 顧客を編集する |
| 顧客削除 | 顧客を削除する |
| 🆕 組織一覧表示 | 組織の一覧を表示する |
| 🆕 組織詳細表示 | 組織の詳細を表示する |
| 🆕 組織作成 | 組織を作成する |
| 🆕 組織編集 | 組織を編集する |
| 🆕 組織削除 | 組織を削除する |


## 画面を考える

先程の画面から最初の画面を変える必要があります。

```mermaid
graph LR
  A[🆕 組織一覧] --> B[🆕 組織詳細]
  A --> C[🆕 組織作成]
  B --> D[顧客一覧]
  D --> E[顧客詳細]
  D --> F[顧客作成]
```

## 画面を作る

次のように画面を作成してください。

| 画面名 | 説明 | コンポーネント |
| --- | --- | --- |
| 🆕 組織一覧 | 組織の一覧を表示する | `TeamCollection` |
| 🆕 組織作成 | 組織を作成する | `TeamCreate` |
| 🆕 組織詳細 | 組織の詳細とそれに属する | `TeamSingle` |
| 顧客一覧 | 組織に属する顧客の一覧を表示する | `CustomerCollection` |
| 顧客詳細 | 顧客の詳細を表示し、編集と削除を行う | `CustomerSingle` |
| 顧客作成 | 指定された組織に顧客を作成する | `CustomerCreate` |

次のファイルを作成してください。中身はタイトルだけで、このあとの手順で作り込みます。

```
./src/routes
├── CustomerCollection.jsx
├── CustomerCreate.jsx
├── CustomerSingle.jsx
├── TeamCollection.jsx
├── TeamCreate.jsx
└── TeamSingle.jsx

```

それぞれの中身は次のとおりです。

### TeamCollection.jsx

```jsx
function TeamCollection () {
  return (
    <div>
      <h1>組織の一覧</h1>
    </div>
  )
}

export default TeamCollection;

```

### TeamSingle.jsx

```jsx
function TeamSingle () {
  return (
    <div>
      <h1>組織の詳細</h1>
    </div>
  )
}

export default TeamSingle;

```

### TeamCreate.jsx

```jsx
function TeamCreate () {
  return (
    <div>
      <h1>組織の作成</h1>
    </div>
  )
}

export default TeamCreate;

```

## パスの設定

次のようにパスを設定してください。

| パス | コンポーネント | 画面名 |
| --- | --- | --- |
| `/` | `TeamCollection` | 組織一覧 |
| `/:teamId` | `TeamSingle` | 組織詳細 |
| `/new` | `TeamCreate` | 組織作成 |
| `/:teamId/customers` | `CustomerCollection` | 顧客一覧 |
| `/:teamId/customers/new` | `CustomerCreate` | 顧客作成 |
| `/:teamId/customers/:customerId` | `CustomerSingle` | 顧客詳細 |

::diff{file="src/App.jsx"}

### 動作確認

それぞれの画面がどのように動作しているのかを確認します。

- 組織の一覧:[`http://localhost:5173/`](http://localhost:5173/)
- 組織の詳細:[`http://localhost:5173/1`](http://localhost:5173/1)
- 組織の作成:[`http://localhost:5173/new`](http://localhost:5173/new)
- 顧客の一覧:[`http://localhost:5173/1/customers`](http://localhost:5173/1/customers)
- 顧客の作成:[`http://localhost:5173/1/customers/new`](http://localhost:5173/1/customers/new)
- 顧客の詳細:[`http://localhost:5173/1/customers/1`](http://localhost:5173/1/customers/1)

顧客の詳細ではエラーが出ていると思います。

## localStorage の準備

`src/storage.js` を修正する

永続化の処理を整理します。今までは customers しかないと考えていたけど teams も必要になりました。

それぞれを変更しましょう。

```js
const STORAGE_KEY_CUSTOMERS = 'customers'
const STORAGE_KEY_TEAMS = 'teams'
const customers = {}
const teams = {}

function save () {
  localStorage.setItem(STORAGE_KEY_TEAMS, JSON.stringify(teams))
  localStorage.setItem(STORAGE_KEY_CUSTOMERS, JSON.stringify(customers))
}

export function load() {
  const customersJson = localStorage.getItem(STORAGE_KEY_CUSTOMERS)
  if (customersJson) {
    Object.assign(customers, JSON.parse(customersJson))
  }
  const teamsJson = localStorage.getItem(STORAGE_KEY_TEAMS)
  if (teamsJson) {
    Object.assign(teams, JSON.parse(teamsJson))
  }
}
```

## 組織の作成

- `src/storage.js` に `createTeam` を追加する
- `src/routes/TeamCreate.jsx` に `createTeam` を使って組織を作成する処理を追加する

### `src/storage.js`

`createTeamId()` は組織IDを生成する

```js

function createTeamId () {
  const now = new Date()
  const time = now.getTime()
  return `team-${time}`
}

export async function createTeam (team) {
  team.id = createTeamId()
  teams[team.id] = team
  save()
}
```

### `src/routes/TeamCreate.jsx`

::diff{file="src/routes/TeamCreate.jsx"}

## 組織の一覧

### `src/storage.js`

- 組織一覧の取得

```js
export async function getTeams () {
  return Object.values(teams)
}
```

### `src/routes/TeamCollection.jsx`

- 組織の一覧の表示
- 各組織詳細画面へのリンクの表示
- 組織作成画面へのリンクの表示

::diff{file="src/routes/TeamCollection.jsx"}

## 組織の詳細

### `src/storage.js`

- 組織の取得
- 組織の更新
- 組織の削除

```js
export async function getTeam (id) {
  if (!teams[id]) throw new Error('組織が見つかりません')
  return teams[id]
}

export async function updateTeam (team) {
  if (!teams[team.id]) throw new Error('組織が見つかりません')
  teams[team.id] = team
  save()
}

export async function deleteTeam (id) {
  if (!teams[id]) throw new Error('組織が見つかりません')
  delete teams[id]
  save()
}

```

### `src/routes/TeamSingle.jsx`

- 組織を取得して表示する
- 組織を変更する
- 組織を削除する
- 顧客一覧へのリンクを表示する

::diff{file="src/routes/TeamSingle.jsx"}

## 顧客一覧の修正

現在の顧客一覧の表示ではすべての顧客を表示している状態です。

組織ごとの顧客一覧を取得するようにしましょう。

### `src/storage.js`

組織ごとの顧客一覧の取得

```js
export async function getCustomersByTeamId (teamId) {
  const allCustomers = Object.values(customers)
  const teamCustomers = allCustomers.filter(customer => customer.teamId === teamId)
  return teamCustomers
}

```

- `const allCustomers = Object.values(customers)` では `customers` オブジェクトの値を配列に変換しています。
- `const teamCustomers = allCustomers.filter(customer => customer.teamId === teamId)` では `teamId` が一致する顧客をフィルタリングしています。
- `return teamCustomers` でフィルタリングした顧客の配列を返しています。

### `src/routes/CustomerCollection.jsx`

顧客一覧の修正として次の変更をします。

- パスパラメータから組織IDの取得
- 組織ごとの顧客一覧の取得
- 顧客作成画面のパスの変更
- 顧客詳細画面のパスの変更

::diff{file="src/routes/CustomerCollection.jsx"}

## 顧客の作成

顧客の作成時に組織を指定する必要があります。

### `src/routes/CustomerCreate.jsx`

::diff{file="src/routes/CustomerCreate.jsx"}

`teamId: params.teamId` で組織IDを指定しています。
`createCustomer` の引数に `teamId` を指定することで、顧客を作成する際に組織IDを指定しています。

## 顧客詳細画面の修正

- パスパラメータの変更への対応
- リンクの修正
- 削除のときに使う ID の修正

### `src/routes/CustomerSingle.jsx`

::diff{file="src/routes/CustomerSingle.jsx"}

## 動作確認

ここまでですべての画面に対しての修正をしました。

次の動作を確認しましょう。

- 組織の作成
- 組織の一覧の表示
- 組織の単一の表示
- 組織の更新
- 組織の削除
- 組織ごとの顧客の一覧の表示
- 組織を指定した顧客の作成
- 顧客の表示
- 顧客の更新
- 顧客の削除

動作確認ができればプロトタイプの作成の完了です。

また、友人に見せに行けるようになりました。

## この節を終えたときのディレクトリ

::tree

:::download
[この節を終えたときのファイル](./project.zip)
:::
