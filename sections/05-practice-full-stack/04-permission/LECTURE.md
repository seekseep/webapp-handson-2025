---
docs: true
title: 機能追加（権限）
---

# 機能追加（権限）

![機能追加（権限）](./images/00-thumbnail.svg)

アプリを営業の人たちが使い始めたところ、こんな相談がありました。

> 間違えて大事な顧客を消してしまった人がいた。顧客や組織を消せるのは管理者だけにしたい。
> それから、ノートを誰が書いたのか分かるようにしてほしい。

この要望に応えるために、アプリを使う人（利用者）と、その人の役割（管理者か一般か）を足し、**役割によってできる操作を変える** ようにします。

前の節を終えていない人は、ここから始められます。`api` で `npm install` と `npm run db:init`、`client` で `npm install` を実行してから始めてください。

:::download
[この節を始めるときのファイル](./start.zip)
:::

:::danger
この節で作る「利用者の選び方」は、**権限の仕組みを学ぶための簡略化** です。利用者はパスワードなどで本人確認をせず、画面のセレクトボックスで選ぶだけです。クライアントは選んだ利用者の ID を `X-User-Id` というヘッダーで送りますが、このヘッダーは誰でも好きな値にできるので、悪意のある人は簡単に管理者になりすませます。

**このまま本番で使ってはいけません。** 実際のアプリでは、ログイン（本人確認）の仕組みを必ず入れます。この節で学ぶのは、本人確認ができたあとの「その人に何を許すか」の部分です。
:::

## 認証と認可

利用者に関する仕組みは、2 つに分けて考えます。

| | 認証（Authentication） | 認可（Authorization） |
| --- | --- | --- |
| 問い | あなたは誰？ | あなたはこれをしてよい？ |
| 例 | パスワードでログインする、Google アカウントでログインする | 管理者だけが削除できる、ノートを書いた本人だけが削除できる |
| 失敗したとき | `401 Unauthorized` | `403 Forbidden` |
| この節では | **簡略化**（画面で選ぶだけ） | 作る |

```mermaid
flowchart LR
  Req["リクエスト"] --> Authn{"認証<br>誰からのリクエスト？"}
  Authn -->|"分からない"| E401["401"]
  Authn -->|"利用者が決まった"| Authz{"認可<br>この操作をしてよい？"}
  Authz -->|"だめ"| E403["403"]
  Authz -->|"よい"| Handler["処理する"]
```

## データを考える

利用者（`user`）のテーブルを足します。役割（`role`）は `admin`（管理者）か `member`（一般）のどちらかです。ノートには、書いた利用者の `userId` を持たせます。

```mermaid
erDiagram
  user["🆕 利用者"] {
    int id "利用者ID"
    string name "名前"
    string role "役割（admin / member）"
  }

  team["組織"] {
    int id "組織ID"
    string name "名前"
  }

  customer["顧客"] {
    int id "顧客ID"
    string name "名前"
    string email "メールアドレス"
    string tel "電話番号"
    string address "住所"
    int teamId "組織ID（無くてもよい）"
  }

  note["ノート"] {
    int id "ノートID"
    string body "本文"
    string createdAt "書いた日時"
    int customerId "顧客ID"
    int userId "🆕 書いた利用者ID"
  }

  team |o--o{ customer : "0か1対多"
  customer ||--o{ note : "1対多"
  user ||--o{ note : "1対多"
```

## 決まりを考える

誰が何をできるのかを表にします。この表がこの節の仕様です。

| 操作 | 管理者（admin） | 一般（member） |
| --- | --- | --- |
| 顧客・組織・ノートを見る | ✅ | ✅ |
| 顧客・組織を作成・編集する | ✅ | ✅ |
| ノートを書く | ✅ | ✅ |
| 顧客を削除する | ✅ | ❌ |
| 組織を削除する | ✅ | ❌ |
| ノートを削除する | ✅（すべて） | 自分が書いたものだけ |

利用者を選んでいないときは、利用者の一覧を見ること以外は何もできません。

## 守るのは Web API

画面で削除のボタンを隠すだけでは、守ったことになりません。開発者ツールのコンソールや `curl` から、直接 `DELETE /customers/1` を送れるからです（[データの作成と更新と削除](../../03-cooperation/04-create-update-delete/LECTURE.md) でもコンソールから送りました）。

```mermaid
flowchart LR
  subgraph Browser["ブラウザ（利用者が自由に操作できる）"]
    UI["画面<br>ボタンを隠す"]
    Console["開発者ツール・curl"]
  end
  subgraph Server["サーバー（利用者は触れない）"]
    API["Web API<br>役割を確かめる"]
  end
  UI -->|"DELETE"| API
  Console -->|"DELETE"| API
```

そこで、**決まりは Web API で確かめ、画面ではボタンを出すかどうかを切り替えるだけ** にします。画面の切り替えは使いやすさのため、Web API の確認は守るためです。

## データベースを変える

::diff{file="api/db/init.sql"}

- `CHECK (role IN ('admin', 'member'))` で、`role` に決めた値以外が入らないようにしています
- 確認用に、管理者 1 人と一般の利用者 2 人を入れています。既存のノートは、それぞれ別の一般の利用者が書いたことにしています

```powershell
> npm run db:init
```

## Web API を作る

### モデル

::diff{file="api/src/models/User.js"}

::diff{file="api/src/models/Note.js"}

::diff{file="api/src/models/index.js"}

### 利用者を確かめるミドルウェア

リクエストごとに「誰からか」と「管理者か」を確かめる処理を、ミドルウェアとして `src/auth.js` に書きます。ミドルウェアは、ルートの処理の前に挟む関数です。`req`・`res`・`next` を受け取り、`next()` を呼ぶと次の処理（ルート）に進みます。呼ばずにレスポンスを返すと、そこで止まります。

::diff{file="api/src/auth.js"}

- `currentUser` は、`X-User-Id` ヘッダーの ID で利用者を探します。見つからなければ `401` を返して止めます。見つかれば `req.user = user` で覚えておき、後のルートで `req.user` として使えるようにします。`req` は 1 つのリクエストの間、ミドルウェアとルートで同じものが渡されます
- `requireAdmin` は、`currentUser` が覚えた利用者が管理者でなければ `403` を返して止めます
- `currentUser` は `async` の関数です。Express 5 では、`async` のミドルウェアの中で起きたエラー（データベースを読めなかった、など）も、エラーのミドルウェアに届きます

```mermaid
sequenceDiagram
  participant Client as クライアント
  participant CU as currentUser
  participant RA as requireAdmin
  participant Route as ルート（削除）

  Client->>CU: DELETE /customers/1<br>X-User-Id: 2
  CU->>CU: 利用者 2 を探す → 営業の高橋
  CU->>RA: next()
  RA->>RA: 役割は member
  RA-->>Client: 403 この操作は管理者だけができます
  Note over Route: 削除の処理は動かない
```

### ミドルウェアを付ける

::diff{file="api/src/index.js"}

- CORS の `allowedHeaders` に `X-User-Id` を足します。自分で決めたヘッダーを付けると、ブラウザはプリフライトリクエストで「このヘッダーを送ってよいか」を問い合わせます。`cors` は `allowedHeaders` を指定しないと問い合わせてきたヘッダーをそのまま許可しますが、ここでは許可するヘッダーをはっきり書いておきます
- プリフライトリクエスト（`OPTIONS`）には、いちばん前の `cors` のミドルウェアが答えます。ブラウザはプリフライトに `X-User-Id` を付けないので、`currentUser` より前で答えることが大切です
- 利用者の一覧（`/users`）は、利用者を選ぶ前に使うので `currentUser` を付けません
- `app.use('/customers', currentUser, customers)` のように、ルーターの前にミドルウェアを並べると、`/customers` と、その下のすべてのパスで `currentUser` を通ってからルーターに進みます

利用者の一覧のルートです。

::diff{file="api/src/routes/users.js"}

### 決まりをルートに書く

顧客と組織の削除には `requireAdmin` を付けます。ルートの第 2 引数にミドルウェアを書くと、そのルートだけに挟めます。

::diff{file="api/src/routes/customers.js"}

- ノートを作るときの `userId` は、リクエストの本文ではなく `req.user`（`currentUser` が確かめた利用者）から決めます。本文で受け取ると、ほかの人になりすましてノートを書けてしまいます
- ノートの一覧では、書いた人の名前を表示するために `user` も一緒に取り出します。`attributes` で、返す列を `id` と `name` にしぼっています

::diff{file="api/src/routes/teams.js"}

ノートの削除は「書いた本人か管理者」なので、`requireAdmin` ではなくルートの中で確かめます。

::diff{file="api/src/routes/notes.js"}

### 動作確認

ブラウザのアドレスバーからはヘッダーを付けられないので、クライアントの画面（<http://localhost:5173/>）の開発者ツールのコンソールから確かめます。

```js
// ヘッダーが無い → 401
const r1 = await fetch('http://localhost:3000/customers')
console.log(r1.status, await r1.json())

// 一般の利用者（ID 2）が顧客を削除しようとする → 403
const r2 = await fetch('http://localhost:3000/customers/3', {
  method: 'DELETE',
  headers: { 'X-User-Id': '2' },
})
console.log(r2.status, await r2.json())
```

`401 {message: '利用者を選んでください'}` と `403 {message: 'この操作は管理者だけができます'}` が表示されれば成功です。`X-User-Id` を `'1'`（管理者）にすると削除できます（`204`）。

## クライアントを作る

### 選んでいる利用者を覚える

::diff{file="client/src/currentUser.js"}

- 選んだ利用者（`id`・`name`・`role`）を、[ローカルストレージ](../../01-react-basic/07-local-storage/LECTURE.md) に JSON で保存します。再読み込みしても選んだままになります

### すべてのリクエストに利用者を付ける

::diff{file="client/src/api.js"}

- `request()` の中でヘッダーを足すので、ほかの関数（`getCustomers()` など）は何も変えずに、すべてのリクエストに `X-User-Id` が付きます。Web API を呼び出す処理を `api.js` にまとめておいた効果です

### 利用者を選ぶ部品

::diff{file="client/src/components/UserSwitcher.jsx"}

- 選んだら `setCurrentUser()` で保存し、`window.location.reload()` で画面を読み込み直します。表示中のデータを、選んだ利用者で取り直すためです

::diff{file="client/src/App.jsx"}

### ボタンを出し分ける

::diff{file="client/src/routes/CustomerSingle.jsx"}

::diff{file="client/src/routes/TeamSingle.jsx"}

::diff{file="client/src/components/CustomerNotes.jsx"}

- `canDelete()` は、Web API の `notes.delete` と同じ条件です。画面と Web API で決まりが 2 か所に書かれることになりますが、画面の方は「ボタンを出すか」だけに使います。もし食い違っても、守っているのは Web API です

## 動作確認

`api` と `client` の両方を起動して、次のことを確かめます。

1. 利用者を選ばずに開くと、顧客一覧が「エラーが発生しました: 利用者を選んでください」になる
2. 「営業の高橋（一般）」を選ぶと、顧客一覧が表示される
   - 顧客詳細・組織詳細に「削除」のボタンが無い
   - 山田太郎のノートのうち、高橋が書いたものにだけ「削除」がある
   - ノートを書くと、書いた人が「営業の高橋」になる
3. 開発者ツールのコンソールから、高橋として顧客の削除を送ると `403` になる（画面にボタンが無くても、Web API が守っている）
4. 「管理者の田中（管理者）」を選ぶと、すべての「削除」のボタンが表示され、削除できる

## まとめ

- 「誰か」を確かめる認証と、「してよいか」を確かめる認可は分けて考える
- 決まりは Web API で確かめ、だめなら `401`・`403` を返す。画面のボタンの出し分けは使いやすさのため
- 共通の確認はミドルウェアにして、ルートの前に挟む
- 「誰が書いたか」のような値は、リクエストの本文ではなく、Web API が確かめた利用者から決める
- この節の利用者の選び方は学習用の簡略化で、本番ではログインの仕組みが必要

これで、04 章のフロントエンド版から始めた顧客管理アプリが、クライアント・Web API・データベースのそろった Web アプリケーションになりました。

## 追加課題

- 組織の作成・編集も管理者だけができるようにしてみましょう。Web API と画面の両方を変える必要があります
- 顧客の編集の履歴（誰がいつ変えたか）を残すテーブルを考えてみましょう

## この節を終えたときのディレクトリ

::tree

:::download
[この節を終えたときのファイル](./project.zip)
:::

::::faq

### 本番では、利用者をどうやって確かめるのですか？

よく使われるのは次のような方法です。

- ID とパスワードでログインし、Web API が発行した **セッション**（Cookie に入れる）で、以降のリクエストの利用者を確かめる
- ログインのときに Web API が署名付きの **トークン**（JWT など）を発行し、クライアントが `Authorization` ヘッダーで送る
- Google や Microsoft などのアカウントでログインする（OAuth 2.0 / OpenID Connect）。認証のサービス（Auth0、Firebase Authentication、Amazon Cognito など）を使うことも多い

どの方法でも、Web API が「このリクエストは誰からか」を **偽造できない形で** 確かめる点が、この節の `X-User-Id` との違いです。利用者が決まったあとの認可（`requireAdmin` やノートの削除の確認）は、この節と同じ考え方で書けます。

:::notice
パスワードを自分で保存する場合は、そのまま保存せずにハッシュ化するなど、守るべきことがたくさんあります。本番で使うときは、実績のあるライブラリや認証のサービスを使ってください。
:::

### 画面のボタンを隠すだけではだめなのですか？

だめです。ブラウザで動くプログラムや送るリクエストは、利用者が自由に書き換えられます。この節の動作確認の 3 のように、ボタンが無くてもコンソールから削除のリクエストを送れます。

### 401 と 403 の違いがよく分かりません

`401` は「あなたが誰か分からない（ログインしていない）」、`403` は「あなたが誰かは分かったが、その操作は許されていない」です。`401` ならログインし直せば通るかもしれませんが、`403` は同じ人のままでは何度やっても通りません。

::::
