---
docs: true
title: 基本的なWebAPI
---

# 基本的なWebAPI

![基本的なWebAPI](./images/00-thumbnail.svg)

それでは[準備したプロジェクト](../01-setup-project/LECTURE.md)を使ってWebAPIの実装をしていきます。

前の節を終えていない人は、ここから始められます。

:::download
[この節を始めるときのファイル](./start.zip)
:::

## 動作確認

次のコマンドを実行することでプロジェクトを起動します。

```powershell
> npm run dev
```

ブラウザで `http://localhost:3000` にアクセスします。

この状態でファイルを変更すると自動で再起動します。

## Hello Express の確認

`./src/index.js` の中身は次のとおりになっています。

```js
import express from 'express'

const app = express()

app.get('/', (req, res) => {
  res.send('Hello Express!')
})

app.listen(3000, (error) => {
  if (error) {
    throw error
  }
  console.log('Server is running on http://localhost:3000')
})

```

### Hello Express! を変えてみる

次のコードを

```js
app.get('/', (req, res) => {
  res.send('Hello Express!')
})
```

次のように変更しましょう。

```js
app.get('/', (req, res) => {
  res.send('こんにちは Express!')
})
```

### 動作確認

ブラウザで `http://localhost:3000` にアクセスします。

`こんにちは Express!` と表示されていれば成功です。

表示されない場合はサーバーが起動しているかを確認しましょう。

## ユーザーの表示

次のコードを追加してください。

```js
app.get('/user', (req, res) => {
  res.json({
    name: '田中太郎',
    age: 18
  })
})
```

`res.json(...)` は、渡した値を JSON の文字列にして返します。レスポンスの `Content-Type` も `application/json` にしてくれます。

### コード全体

コード全体は次のようになっています。

コードの階層構造が崩れていないことに注意してください。`app.listen(...)` は最後に書きます。

```js
import express from 'express'

const app = express()

app.get('/', (req, res) => {
  res.send('こんにちは Express!')
})

app.get('/user', (req, res) => {
  res.json({
    name: '田中太郎',
    age: 18
  })
})

app.listen(3000, (error) => {
  if (error) {
    throw error
  }
  console.log('Server is running on http://localhost:3000')
})

```

### 動作確認

ブラウザで `http://localhost:3000/user` にアクセスします。

`{"name":"田中太郎","age":18}` と表示されていれば成功です。

### 課題

- `name` と `age` を自分の名前と年齢に変更してください。

## JSON

JSONとはJavaScript Object Notationの略で、データを表現するためのフォーマットです。

プログラムがデータ構造を扱うためのフォーマットとして広く使われています。JSON自体は文字列ですがそれらに対して規約を設けることで構造的なデータを表現することができます。

次のような構造を文字列で表すことができます。

```json
{
  "name": "田中太郎",
  "age": 18,
  "isStudent": true,
  "hobby": [
    "サッカー",
    "バスケットボール"
  ]
}
```

次のように1行の文字列にしても同じ意味になります。

```json
{"name": "田中太郎","age": 18,"isStudent": true,"hobby": ["サッカー","バスケットボール"]}
```

JSON はWebAPI以外でもAWSの設定などにも使われます。

## パスパラメータ

IDを指定してユーザーを取得するようなAPIを作成してみましょう。

### 仕様

- `/user/1` にアクセスすると田中太郎の情報を取得できる
- `/user/2` にアクセスすると山田花子の情報を取得できる
- `/user/3` にアクセスすると佐藤次郎の情報を取得できる

### データ

#### 田中太郎

名前は `田中太郎` で年齢は `18` です。
住所は `東京都` です。
趣味は `サッカー` と `バスケットボール` です。

#### 山田花子

名前は `山田花子` で年齢は `20` です。
住所は `大阪府` です。
趣味は `バレーボール` と `テニス` です。

#### 佐藤次郎

名前は `佐藤次郎` で年齢は `22` です。
住所は `北海道` です。
趣味は `野球` と `サッカー` です。

### コード

```js
app.get('/user/:id', (req, res) => {
  const id = req.params.id

  if (id === '1') {
    return res.json({
      name: '田中太郎', age: 18,
      address: '東京都',
      hobbies: ['サッカー', 'バスケットボール']
    })
  }

  if (id === '2') {
    return res.json({
      name: '山田花子', age: 20,
      address: '大阪府',
      hobbies: ['バレーボール', 'テニス']
    })
  }

  if (id === '3') {
    return res.json({
      name: '佐藤次郎', age: 22,
      address: '北海道',
      hobbies: ['野球', 'サッカー']
    })
  }

  res.status(404).json({
    message: 'User not found'
  })
})
```

### 説明

`/user/:id` とすることでパスから `id` を取得することができます。

プログラムの中では次のようにして取り出しています。

```js
const id = req.params.id
```

パスから取り出した値は文字列です。そのため `'1'` のような文字列と比べています。

if 文を使って `id` の値によって返すデータを変更しています。`return res.json(...)` のように `return` を付けているのは、レスポンスを返したあとに下の処理へ進まないようにするためです。

どれにも当てはまらないときは、`res.status(404)` でステータスコードを `404`（見つからない）にしてから、`json(...)` でメッセージを返します。

### 動作確認

ブラウザで次のURLにアクセスしてみましょう。
- `http://localhost:3000/user/1`
- `http://localhost:3000/user/2`
- `http://localhost:3000/user/3`

それぞれに対応したJSONが表示されていれば成功です。

`http://localhost:3000/user/4` を開くと `{"message":"User not found"}` が表示されます。開発者ツールの「Network」で、ステータスが `404` になっていることも確かめましょう。

## ユーザーの一覧

次のようなAPIを作成してみましょう。

### 仕様

- `/users` にアクセスするとユーザーの一覧を取得できる

### コード

```js
const users = [
  {
    id: 1,
    name: '田中太郎',
    age: 18,
    address: '東京都',
    hobbies: ['サッカー', 'バスケットボール']
  },
  {
    id: 2,
    name: '山田花子',
    age: 20,
    address: '大阪府',
    hobbies: ['バレーボール', 'テニス']
  },
  {
    id: 3,
    name: '佐藤次郎',
    age: 22,
    address: '北海道',
    hobbies: ['野球', 'サッカー']
  }
]

app.get('/users', (req, res) => {
  res.json(users)
})
```

## まとめ

この節では、Expressを使ったWebAPIの実装を行いました。

次はデータベースの基本的な操作を確認していきます。

## この節を終えたときのディレクトリ

::tree

:::download
[この節を終えたときのファイル](./project.zip)
:::
