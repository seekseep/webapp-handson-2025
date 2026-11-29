---
docs: true
title: データベースとWebAPIの連携
---

# データベースとWebAPIの連携

![データベースとWebAPIの連携](./images/00-thumbnail.svg)

## データベースから取得した値を API から返す

このセクションでは、**SQLite のデータベースからデータを取得し、API を通じてクライアントに返す** 仕組みを実装します。

最初は SQL を直接実行してデータを読み書きします。次の節では、同じものを ORM（Sequelize）を使って書き直します。

---

## プロジェクトの作成

まずは、プロジェクトを作成します。[Express のプロジェクトのセットアップ](../01-setup-project/LECTURE.md) と同じ手順で、`sequelize-api` という新しいプロジェクトを作ります（名前は次の節で Sequelize を入れることから付けています）。

```powershell
> mkdir sequelize-api
> cd sequelize-api
> npm init -y
> npm pkg set type=module
> npm pkg set "scripts.dev=node --watch src/index.js"
> npm pkg set "scripts.start=node src/index.js"
> npm pkg delete scripts.test
```

### 依存パッケージのインストール

```powershell
> npm install express sqlite3 cors
```

| パッケージ | 説明 |
| --- | --- |
| express | Web アプリケーションフレームワーク |
| sqlite3 | Node.js から SQLite のデータベースを操作する |
| cors | 別のオリジン（ページ）からの呼び出しを許可する（CORS） |

::diff{file="package.json" by="command" from="none"}

### Git で管理しないファイル

`node_modules` と、このあと作るデータベースのファイル（`database.sqlite`）は Git に入れません。

::diff{file=".gitignore" from="none"}

### ディレクトリ構成

次のような状態です

```
.
├── .gitignore
├── node_modules
├── package-lock.json
└── package.json
```

### src/index.js

`src/index.js` を作成します。

```js
import cors from 'cors'
import express from 'express'

const app = express()

app.use(cors())

app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.listen(3000, (error) => {
  if (error) {
    throw error
  }
  console.log('Server is running on http://localhost:3000')
})

```

- `app.use(cors())` で、ほかのページ（オリジン）から開いた開発者ツールでも、この API を呼び出せるようにしています。CORS については [クライアントからのWebAPIの呼び出し](../../03-cooperation/02-call-web-api/LECTURE.md) で詳しく学びます

`npm run dev` で起動し、`http://localhost:3000` にアクセスすると `Hello World!` が表示されます。

## データベースの用意

データベースには SQLite を使用します。

### データベースの作成

```bash
> sqlite3 database.sqlite
```

### テーブルの作成

会社、部署、従業員のテーブルを作成します。

```sql
CREATE TABLE company (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  address TEXT NOT NULL
);
```

```sql
CREATE TABLE team (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  company_id INTEGER NOT NULL
);
```

```sql
CREATE TABLE employee (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  seniority INTEGER NOT NULL,
  team_id INTEGER NOT NULL
);
```

### データの挿入

作成したテーブルにデータを挿入します。

:::notice
SQL の文字列は 'シングルクォート' で囲みます。SQLite 3.41.0 以降の `sqlite3` コマンドでは、"ダブルクォート" で囲んだ文字列はエラーになります。
:::

```sql
INSERT INTO company (name, address) VALUES
  ('大阪商事','大阪府大阪市'),
  ('東京貿易','東京都港区'),
  ('福岡カンパニー','福岡県福岡市');
```

```sql
INSERT INTO team (name, company_id) VALUES
  ('営業', (SELECT id FROM company WHERE name = '東京貿易')),
  ('開発', (SELECT id FROM company WHERE name = '東京貿易')),
  ('人事', (SELECT id FROM company WHERE name = '東京貿易')),
  ('営業', (SELECT id FROM company WHERE name = '大阪商事')),
  ('開発', (SELECT id FROM company WHERE name = '大阪商事')),
  ('人事', (SELECT id FROM company WHERE name = '大阪商事')),
  ('営業', (SELECT id FROM company WHERE name = '福岡カンパニー')),
  ('開発', (SELECT id FROM company WHERE name = '福岡カンパニー')),
  ('人事', (SELECT id FROM company WHERE name = '福岡カンパニー'));
```

```sql
INSERT INTO employee (name, email, seniority, team_id) VALUES
  ('田中太郎', 'taro@tanaka.jp', 5, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '東京貿易' AND team.name = '営業' LIMIT 1)),
  ('山田花子', 'hanako@yamada.jp', 11, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '東京貿易' AND team.name = '営業' LIMIT 1)),
  ('鈴木慶一', 'keichi@suzuki.jp', 15, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '東京貿易' AND team.name = '開発' LIMIT 1)),
  ('中村恵', 'megumi@nakamura.jp', 2, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '大阪商事' AND team.name = '開発' LIMIT 1)),
  ('木下祐介', 'yusuke@kinoshita.jp', 1, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '大阪商事' AND team.name = '人事' LIMIT 1)),
  ('ジョーンフガート', 'doe@fugate.com', 1, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '福岡カンパニー' AND team.name = '人事' LIMIT 1)),
  ('左雨泽', 'yuze@zuo.ch', 11, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '福岡カンパニー' AND team.name = '営業' LIMIT 1)),
  ('佐藤健', 'sato@tokyo.co.jp', 3, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '東京貿易' AND team.name = '開発' LIMIT 1)),
  ('高橋愛', 'ai@tokyo.co.jp', 7, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '東京貿易' AND team.name = '営業' LIMIT 1)),
  ('伊藤和也', 'kazuya@tokyo.co.jp', 10, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '東京貿易' AND team.name = '人事' LIMIT 1)),
  ('藤井誠', 'fujii@osaka.co.jp', 6, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '大阪商事' AND team.name = '営業' LIMIT 1)),
  ('三浦亮', 'miura@osaka.co.jp', 9, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '大阪商事' AND team.name = '開発' LIMIT 1)),
  ('大塚佳奈', 'kana@osaka.co.jp', 4, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '大阪商事' AND team.name = '人事' LIMIT 1)),
  ('村上翔', 'murakami@fukuoka.co.jp', 2, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '福岡カンパニー' AND team.name = '営業' LIMIT 1)),
  ('橋本悠', 'hashimoto@fukuoka.co.jp', 8, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '福岡カンパニー' AND team.name = '開発' LIMIT 1)),
  ('松井玲奈', 'rena@fukuoka.co.jp', 5, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '福岡カンパニー' AND team.name = '人事' LIMIT 1)),
  ('加藤直樹', 'kato@tokyo.co.jp', 12, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '東京貿易' AND team.name = '営業' LIMIT 1)),
  ('石田健一', 'ishida@osaka.co.jp', 14, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '大阪商事' AND team.name = '開発' LIMIT 1)),
  ('小林優', 'kobayashi@fukuoka.co.jp', 3, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '福岡カンパニー' AND team.name = '営業' LIMIT 1)),
  ('清水健', 'shimizu@fukuoka.co.jp', 7, (SELECT team.id FROM team JOIN company ON team.company_id = company.id WHERE company.name = '福岡カンパニー' AND team.name = '開発' LIMIT 1));
```

### データの確認

```sql
SELECT * FROM company;
1|大阪商事|大阪府大阪市
2|東京貿易|東京都港区
3|福岡カンパニー|福岡県福岡市
```

```sql
SELECT * FROM team;
1|営業|2
2|開発|2
3|人事|2
4|営業|1
5|開発|1
6|人事|1
7|営業|3
8|開発|3
9|人事|3
```

```sql
SELECT * FROM employee;
1|田中太郎|taro@tanaka.jp|5|1
2|山田花子|hanako@yamada.jp|11|1
3|鈴木慶一|keichi@suzuki.jp|15|2
4|中村恵|megumi@nakamura.jp|2|5
5|木下祐介|yusuke@kinoshita.jp|1|6
6|ジョーンフガート|doe@fugate.com|1|9
7|左雨泽|yuze@zuo.ch|11|7
8|佐藤健|sato@tokyo.co.jp|3|2
9|高橋愛|ai@tokyo.co.jp|7|1
10|伊藤和也|kazuya@tokyo.co.jp|10|3
11|藤井誠|fujii@osaka.co.jp|6|4
12|三浦亮|miura@osaka.co.jp|9|5
13|大塚佳奈|kana@osaka.co.jp|4|6
14|村上翔|murakami@fukuoka.co.jp|2|7
15|橋本悠|hashimoto@fukuoka.co.jp|8|8
16|松井玲奈|rena@fukuoka.co.jp|5|9
17|加藤直樹|kato@tokyo.co.jp|12|1
18|石田健一|ishida@osaka.co.jp|14|5
19|小林優|kobayashi@fukuoka.co.jp|3|7
20|清水健|shimizu@fukuoka.co.jp|7|8
```


## 会社の一覧の取得

まずは、会社の一覧を取得するエンドポイントを作成します。

### ルーターの作成

会社に関するエンドポイント（`/companies` から始まるもの）は、`src/routes/companies.js` にまとめます。Express では、`express.Router()` で作ったルーターにエンドポイントを書き、`app.use()` でアプリケーションにつなげます。

`src/routes/companies.js` を次のように書きます。まずはデータベースを使わず、プログラムの中に書いた値を返します。

```js
import express from 'express'

const router = express.Router()

router.get('/', async (req, res) => {
  const companies = []

  companies.push({
    id: 1,
    name: '大阪商事',
    address: '大阪府大阪市'
  })

  companies.push({
    id: 2,
    name: '東京貿易',
    address: '東京都港区'
  })

  companies.push({
    id: 3,
    name: '福岡カンパニー',
    address: '福岡県福岡市'
  })

  res.json(companies)
})

export default router
```

`src/index.js` でルーターを読み込み、`/companies` につなげます。`app.listen(...)` より前に書きます。

```js
import cors from 'cors'
import express from 'express'
import companies from './routes/companies.js'

const app = express()

app.use(cors())

app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.use('/companies', companies)
```

- `app.use('/companies', companies)` で、`/companies` から始まるリクエストをルーターに渡します
- ルーターの中では、`/companies` を省いたパスで書きます。`router.get('/', ...)` は `GET /companies`、このあと書く `router.get('/:id', ...)` は `GET /companies/:id` になります

```mermaid
flowchart LR
  Index["src/index.js<br>app"] -->|"app.use('/companies', ...)"| Companies["src/routes/companies.js<br>router"]
  Companies --> List["GET /"]
  Companies --> Get["GET /:id"]
  Companies --> Create["POST /"]
  Companies --> Update["PUT /:id"]
  Companies --> Delete["DELETE /:id"]
```

### curl を使った動作確認

```bash
$ curl http://localhost:3000/companies
```

### ブラウザの開発者ツールを使った動作確認

ブラウザの開発者ツールを使って、会社の一覧を取得します。

```js
const response = await fetch('http://localhost:3000/companies')
const data = await response.json()
console.log(data)
```

### データベースからの取得

SQLを実行してデータを取得します。`src/routes/companies.js` の先頭で `sqlite3` を読み込みます。

```js
import express from 'express'
import sqlite3 from 'sqlite3'
```

次の処理では、データベースを開いて、`company` テーブルからデータを取得しています。

```js
router.get('/', async (req, res) => {
  const db = new sqlite3.Database('./database.sqlite')

  const rows = await new Promise((resolve, reject) => {
    db.all('SELECT * FROM company', (err, rows) => {
      if (err) {
        reject(err)
      } else {
        resolve(rows)
      }
    })
  })

  db.close()

  res.json(rows)
})
```

- `db.all(SQL, コールバック)` は、結果のすべての行を配列でコールバックに渡します
- `sqlite3` の関数は結果をコールバックで返すので、`new Promise` で包んで `await` で待てるようにしています。成功したら `resolve(rows)` で行を返し、失敗したら `reject(err)` でエラーにします
- 各行は `{ id: 1, name: '大阪商事', address: '大阪府大阪市' }` のようなオブジェクトなので、そのまま `res.json(rows)` で返します

### curl を使った動作確認

```bash
$ curl http://localhost:3000/companies
```

### ブラウザの開発者ツールを使った動作確認

ブラウザの開発者ツールを使って、会社の一覧を取得します。

```js
const response = await fetch('http://localhost:3000/companies')
const data = await response.json()
console.log(data)
```

## 会社の取得

会社のIDを指定して、会社の情報を取得するエンドポイントを作成します。

```js
router.get('/:id', async (req, res) => {
  const db = new sqlite3.Database('./database.sqlite')

  const id = req.params.id

  const row = await new Promise((resolve, reject) => {
    db.get('SELECT * FROM company WHERE id = ?', [id], (err, row) => {
      if (err) {
        reject(err)
      } else {
        resolve(row)
      }
    })
  })

  db.close()

  if (!row) {
    return res.status(404).json({ message: 'Not Found' })
  }

  res.json(row)
})
```

- `db.get` は、結果の最初の 1 行だけを返します。当てはまる行が無いときは `undefined` になるので、`404` を返します
- SQL の `?` には、2 番目の引数の配列の値が順に入ります。値を SQL の文字列に直接つなげないことで、SQL インジェクションを防ぎます

### curl を使った動作確認

```bash
$ curl http://localhost:3000/companies/1
```

### ブラウザの開発者ツールを使った動作確認

ブラウザの開発者ツールを使って、会社の情報を取得します。

```js
const response = await fetch('http://localhost:3000/companies/1')
const data = await response.json()
console.log(data)
```

## 会社の作成

新しい会社を作成するエンドポイントを作成します。

### リクエストの本文を読む

作成や更新では、リクエストの本文（JSON）で会社の名前と住所を受け取ります。Express は、そのままでは本文を読みません。`src/index.js` に `express.json()` を足すと、本文の JSON を読んで `req.body` に入れてくれます。ルーターをつなげるより前に書きます。

```js
app.use(cors())
// リクエストの本文の JSON を読み、req.body に入れる
app.use(express.json())
```

### エンドポイント

```js
router.post('/', async (req, res) => {
  const db = new sqlite3.Database('./database.sqlite')

  const name = req.body.name
  const address = req.body.address

  const id = await new Promise((resolve, reject) => {
    db.run('INSERT INTO company (name, address) VALUES (?, ?)', [name, address], function (err) {
      if (err) {
        reject(err)
      } else {
        resolve(this.lastID)
      }
    })
  })

  db.close()

  res.status(201).json({ id })
})
```

- `db.run` は、結果の行を返さない SQL（`INSERT`・`UPDATE`・`DELETE`）に使います
- コールバックを `function` で書くと、`this.lastID` で追加した行の ID を取り出せます（アロー関数では `this` が使えません）
- `res.status(201)` で、ステータスコードを「作成できた」を表す `201 Created` にしてから JSON を返します。何も指定しないと `200 OK` です

### curl  を使ったテスト

curl を使って、新しい会社を作成します。

```bash
$ curl -X POST -H "Content-Type: application/json" -d '{"name":"札幌商事","address":"北海道札幌市"}' http://localhost:3000/companies
```

追加されていることを確認する。

```bash
$ curl http://localhost:3000/companies
```

### 開発者ツールを使ったテスト

ブラウザで開発者ツールを使って、新しい会社を作成します。

```js
const response = await fetch('http://localhost:3000/companies', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: '名古屋商事',
    address: '愛知県名古屋市'
  })
})
const data = await response.json()
console.log(data)
```

`express.json()` が読むのは、`Content-Type: application/json` のリクエストだけです。ヘッダーを付け忘れると `req.body` が `undefined` になります。

追加されていることを確認する

```js
const response = await fetch('http://localhost:3000/companies')
const data = await response.json()
console.log(data)
```

## 会社の更新

会社の情報を更新するエンドポイントを作成します。

```js
router.put('/:id', async (req, res) => {
  const db = new sqlite3.Database('./database.sqlite')

  const id = req.params.id
  const name = req.body.name
  const address = req.body.address

  const changes = await new Promise((resolve, reject) => {
    db.run('UPDATE company SET name = ?, address = ? WHERE id = ?', [name, address, id], function (err) {
      if (err) {
        reject(err)
      } else {
        resolve(this.changes)
      }
    })
  })

  db.close()

  if (changes === 0) {
    return res.status(404).json({ message: 'Not Found' })
  }

  res.json({ id })
})
```

- `this.changes` は、SQL で変更された行の数です。`0` なら、その ID の会社が無かったということなので `404` を返します

### curl を使ったテスト

curl を使って、会社の情報を更新します。

```bash
$ curl -X PUT -H "Content-Type: application/json" -d '{"name":"アメリカ商事","address":"ヒューストン"}' http://localhost:3000/companies/1
```

更新されていることを確認する。

```bash
$ curl http://localhost:3000/companies/1
```

### 開発者ツールを使ったテスト

ブラウザで開発者ツールを使って、会社の情報を更新します。

```js
const response = await fetch('http://localhost:3000/companies/1', {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: 'ブラジル商事',
    address: 'リオデジャネイロ'
  })
})
const data = await response.json()
console.log(data)
```

更新されていることを確認する。

```js
const response = await fetch('http://localhost:3000/companies/1')
const data = await response.json()
console.log(data)
```

## 会社の削除

会社を削除するエンドポイントを作成します。

```js
router.delete('/:id', async (req, res) => {
  const db = new sqlite3.Database('./database.sqlite')

  const id = req.params.id

  const changes = await new Promise((resolve, reject) => {
    db.run('DELETE FROM company WHERE id = ?', [id], function (err) {
      if (err) {
        reject(err)
      } else {
        resolve(this.changes)
      }
    })
  })

  db.close()

  if (changes === 0) {
    return res.status(404).json({ message: 'Not Found' })
  }

  res.json({ id })
})
```

### curl を使ったテスト

curl を使って、会社を削除します。

```bash
$ curl -X DELETE http://localhost:3000/companies/1
```

削除されていることを確認する。

```bash
$ curl http://localhost:3000/companies
```

### 開発者ツールを使ったテスト

ブラウザで開発者ツールを使って、会社を削除します。

```js
const response = await fetch('http://localhost:3000/companies/1', {
  method: 'DELETE'
})
const data = await response.json()
console.log(data)
```

削除されていることを確認する。

```js
const response = await fetch('http://localhost:3000/companies')
const data = await response.json()
console.log(data)
```

## 見つからないときとエラーのとき

### エラーを起こしてみる

`company` テーブルの `address` は `NOT NULL`（空にできない）です。住所を付けずに会社を作成してみましょう。

```bash
$ curl -X POST -H "Content-Type: application/json" -d '{"name":"住所なし商事"}' http://localhost:3000/companies
```

`INSERT` が失敗して `reject(err)` が呼ばれ、`await` のところでエラーになります。Express 5 では、`async` の関数の中で起きたエラーは自動でエラー処理に回され、ステータスコード `500` のレスポンスになります。いまは Express が用意しているエラーの画面（HTML）が返ってきます。

存在しないパス（`http://localhost:3000/abc` など）を開いたときも、Express が用意している `Cannot GET /abc` という HTML が返ってきます。

Web API なので、どちらも JSON で返すようにします。

### 404 とエラーを処理するミドルウェア

`src/index.js` の、ルーターをつなげた行より後ろ（`app.listen(...)` より前）に、次の 2 つを足します。

```js
app.use('/companies', companies)

// どのルートにも当てはまらなかったリクエスト
app.use((req, res) => {
  res.status(404).json({ message: 'Not Found' })
})

// ルートの中で起きたエラーは、ここに届く
app.use((err, req, res, next) => {
  // express.json() が本文を読めなかったとき（JSON の書き方の誤りなど）は、err.status に 400 番台が入っている
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ message: 'リクエストの本文を読めませんでした' })
  }

  console.error(err)
  res.status(500).json({ message: 'サーバーでエラーが発生しました' })
})
```

`app.use()` に渡す関数を **ミドルウェア** と呼びます。Express は、リクエストを上から順にミドルウェアやルートに渡していきます。

- 1 つ目は、上のどのルートでもレスポンスを返さなかったときに届きます。そのため、ルートより **後ろ** に書きます
- 2 つ目のように引数が 4 つ（`err, req, res, next`）の関数は、エラーを処理するミドルウェアになります。使わなくても `next` まで書いて、引数を 4 つにします
- エラーの中身はターミナルに出し（`console.error`）、クライアントには詳しい中身を見せずにメッセージだけを返します

もう一度、住所を付けずに作成すると `{"message":"サーバーでエラーが発生しました"}` が、存在しないパスを開くと `{"message":"Not Found"}` が返ることを確かめましょう。

## 会社の取得の機能追加

会社を取得した時に部署の内容も一緒に取得できるようにしましょう。

### データ構造

次のようなデータを返すとします。

```json
{
  "id": 1,
  "name": "大阪商事",
  "address": "大阪府大阪市",
  "teams": [
    {
      "id": 4,
      "name": "営業"
    },
    {
      "id": 5,
      "name": "開発"
    },
    {
      "id": 6,
      "name": "人事"
    }
  ]
}
```

### SQL

company.id が 1 の会社の部署を取得する SQL は次のようになります。

```sql
SELECT
  company.id AS company_id,
  company.name AS company_name,
  company.address AS company_address,
  team.id AS team_id,
  team.name AS team_name
FROM
  company
LEFT JOIN
  team
ON
  company.id = team.company_id
WHERE
  company.id = 1
```

`LEFT JOIN` は、部署が 1 つも無い会社でも、会社の行を残します（部署の列は `NULL` になります）。`JOIN`（`INNER JOIN`）だと、部署の無い会社は結果に出てこなくなり、「会社が無い」のと区別できません。

### エンドポイント

```js
router.get('/:id', async (req, res) => {
  const db = new sqlite3.Database('./database.sqlite')

  const id = req.params.id

  const rows = await new Promise((resolve, reject) => {
    db.all(`
      SELECT
        company.id AS company_id,
        company.name AS company_name,
        company.address AS company_address,
        team.id AS team_id,
        team.name AS team_name
      FROM
        company
      LEFT JOIN
        team
      ON
        company.id = team.company_id
      WHERE
        company.id = ?
    `, [id], (err, rows) => {
      if (err) {
        reject(err)
      } else {
        resolve(rows)
      }
    })
  })

  db.close()

  if (rows.length === 0) {
    return res.status(404).json({ message: 'Not Found' })
  }

  const company = {
    id: rows[0].company_id,
    name: rows[0].company_name,
    address: rows[0].company_address,
    teams: []
  }

  for (const row of rows) {
    // 部署が 1 つも無い会社は、team_id が null の行が 1 行だけ返ってくる
    if (row.team_id !== null) {
      company.teams.push({
        id: row.team_id,
        name: row.team_name
      })
    }
  }

  res.json(company)
})
```

部署の数だけ行が返ってくるので、`db.get`（最初の 1 行だけ）ではなく `db.all`（すべての行）を使います。

各行は次のようなデータが入っています。

```json
{
  "company_id": 1,
  "company_name": "大阪商事",
  "company_address": "大阪府大阪市",
  "team_id": 4,
  "team_name": "営業"
}
```

```json
{
  "company_id": 1,
  "company_name": "大阪商事",
  "company_address": "大阪府大阪市",
  "team_id": 5,
  "team_name": "開発"
}
```

```json
{
  "company_id": 1,
  "company_name": "大阪商事",
  "company_address": "大阪府大阪市",
  "team_id": 6,
  "team_name": "人事"
}
```

- 行が 1 つも無ければ、その ID の会社がないので `404` を返します
- 会社の値はどの行も同じなので、最初の行（`rows[0]`）から会社を作ります
- すべての行ごとに、`company.teams` に部署の情報を追加します。部署の無い会社では `team_id` が `null` の行が 1 行だけ返ってくるので、そのときは追加しません

### curl を使った動作確認

```bash
$ curl http://localhost:3000/companies/2
```

先ほど作った札幌商事のように、部署の無い会社では `"teams":[]` になります。

### ブラウザの開発者ツールを使った動作確認

ブラウザの開発者ツールを使って、会社の情報を取得します。

```js
const response = await fetch('http://localhost:3000/companies/2')
const data = await response.json()
console.log(data)
```

## コードの確認

ここまで直接SQLを操作しながらWebAPIを開発してきました。

コード全体を、ページの最後の「この節を終えたときのディレクトリ」で確認してみましょう。`src/index.js` にはアプリケーション全体の設定（CORS・JSON の読み込み・ルーターをつなげる・404 とエラーの処理）が、`src/routes/companies.js` には会社のエンドポイントが入っています。

コネクションの作成とクローズが各エンドポイントで行われているため、コードが冗長になっています。
その他にもSQLを直接操作しているため、エンドポイントごとにSQLが記述されているため、コードが複雑になっています。

これらの課題を解決するために、ORMを使って整理していきます。

## この節を終えたときのディレクトリ

::tree{from="none"}

:::download
[この節を終えたときのファイル](./project.zip)
:::

:::faq

### `SQLITE_ERROR: no such table: company` と出ます

データベースのテーブルを作っていないか、別のフォルダで起動しています。`database.sqlite` は、`npm run dev` を実行したフォルダからの相対パスで開いています。`sequelize-api` のフォルダで起動してください。

### `Cannot read properties of undefined (reading 'name')` と出ます

`req.body` が `undefined` です。`src/index.js` に `app.use(express.json())` があるか、リクエストに `Content-Type: application/json` のヘッダーを付けているかを確かめてください。

:::
