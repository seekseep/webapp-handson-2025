---
docs: true
title: ORMの利用
---

# ORMの利用

![ORMの利用](./images/00-thumbnail.svg)

前の節で SQL を直接書いて作った Web API を、ORM の Sequelize を使って書き直します。

前の節を終えていない人は、ここから始められます。

:::download
[この節を始めるときのファイル](./start.zip)
:::

## ORM

ORM (Object-Relational Mapping) は、オブジェクトとリレーショナルデータベースのデータをマッピングするためのツールです。

この節では、Express とよく組み合わせて使われる ORM の [Sequelize](https://sequelize.org/) を使います。

### Sequelize のインストール

```powershell
> npm install sequelize
```

::diff{file="package.json" by="command"}

## データベースの準備

動作確認のためにデータの変更があったので元の状態に戻します。

### 初期化用SQLの準備

次のSQLを`init.sql`として保存します。

::diff{file="init.sql"}

### データベースの削除

```powershell
$ rm database.sqlite
```

### SQLの実行

```powershell
$ sqlite3 database.sqlite < init.sql
```

:::notice
PowerShell では `<` が使えません。`sqlite3 database.sqlite ".read init.sql"` で `init.sql` を読み込んで実行してください。
:::

### データの確認

```powershell
$ sqlite3 database.sqlite
sqlite> .tables
company   employee  team
sqlite> SELECT * FROM company;
1|大阪商事|大阪府大阪市
2|東京貿易|東京都港区
3|福岡カンパニー|福岡県福岡市
```

## モデルの準備

### Sequelize のセットアップ

データベースへの接続を作ります。

::diff{file="src/db.js"}

### モデルの作成

`src/models` ディレクトリを作成して、`Company.js` を作成します。

::diff{file="src/models/Company.js"}

## 会社の一覧の取得

会社の一覧をSequlizeを使って取得するエンドポイントを作成します。

`src/routes/companies.js` の `sqlite3` を読み込んでいた行を、`Company` モデルを読み込む行に書き換えます。

```js
import express from 'express'
import Company from '../models/Company.js'
```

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

を次のように書き換えます

```js
router.get('/', async (req, res) => {
  const companies = await Company.findAll()
  res.json(companies)
})
```

`http://localhost:3000/companies` にアクセスして、データが取得できることを確認します。

## 会社の取得

一度会社だけの取得として書き換えます。

```js
router.get('/:id', async (req, res) => {
  const db = new sqlite3.Database('./database.sqlite')

  const id = req.params.id

  const rows = await new Promise((resolve, reject) => {
    db.all(`
      SELECT
      ...
    `, [id], (err, rows) => {
      ...
    })
  })

  db.close()

  ...

  res.json(company)
})

```

このコードは次のようなコードに書き換わります。

```js
router.get('/:id', async (req, res) => {
  const id = req.params.id
  const company = await Company.findByPk(id)

  if (!company) {
    return res.status(404).json({ message: 'Not Found' })
  }

  res.json(company)
})
```

`findByPk` は、主キー（`id`）で 1 件を探します。見つからなければ `null` を返します。

`http://localhost:3000/companies/1` にアクセスして、データが取得できることを確認します。

## 会社の作成

会社の作成をSequlizeを使って書き換えます。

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

を次のように書き換えます。

```js
router.post('/', async (req, res) => {
  const name = req.body.name
  const address = req.body.address

  const company = await Company.create({ name, address })

  res.status(201).json({ id: company.id })
})
```

`http://localhost:3000/companies` にPOSTリクエストを送信して、データが追加されることを確認します。

`name` を付けずに送ると、モデルの `allowNull: false` の確認で `Company.create` がエラーになり、前の節で作ったエラーのミドルウェアが `500` を返します。

## 会社の更新

会社の更新をSequlizeを使って書き換えます。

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

を次のように書き換えます。

```js
router.put('/:id', async (req, res) => {
  const id = req.params.id
  const name = req.body.name
  const address = req.body.address

  const [changes] = await Company.update({ name, address }, { where: { id } })

  if (changes === 0) {
    return res.status(404).json({ message: 'Not Found' })
  }

  res.json({ id })
})
```

`Company.update` は、変更した行の数を配列の 1 つ目に入れて返します。`const [changes] = ...` で 1 つ目を取り出しています。

## 会社の削除

会社の削除をSequlizeを使って書き換えます。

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

を次のように書き換えます。

```js
router.delete('/:id', async (req, res) => {
  const id = req.params.id

  const changes = await Company.destroy({ where: { id } })

  if (changes === 0) {
    return res.status(404).json({ message: 'Not Found' })
  }

  res.json({ id })
})
```

## 現在のコードの確認

ライブラリを導入してコードが簡潔になりました。`src/routes/companies.js` は次のようになっています。`src/index.js` は前の節のままです。

```js
import express from 'express'
import Company from '../models/Company.js'

const router = express.Router()

router.get('/', async (req, res) => {
  const companies = await Company.findAll()
  res.json(companies)
})

router.get('/:id', async (req, res) => {
  const id = req.params.id
  const company = await Company.findByPk(id)

  if (!company) {
    return res.status(404).json({ message: 'Not Found' })
  }

  res.json(company)
})

router.post('/', async (req, res) => {
  const name = req.body.name
  const address = req.body.address

  const company = await Company.create({ name, address })

  res.status(201).json({ id: company.id })
})

router.put('/:id', async (req, res) => {
  const id = req.params.id
  const name = req.body.name
  const address = req.body.address

  const [changes] = await Company.update({ name, address }, { where: { id } })

  if (changes === 0) {
    return res.status(404).json({ message: 'Not Found' })
  }

  res.json({ id })
})

router.delete('/:id', async (req, res) => {
  const id = req.params.id

  const changes = await Company.destroy({ where: { id } })

  if (changes === 0) {
    return res.status(404).json({ message: 'Not Found' })
  }

  res.json({ id })
})

export default router

```

## 参照したデータの取り方

会社を取得する時に、部署の情報も取得するようにします。

### Team モデルの作成

::diff{file="src/models/Team.js"}

`company_id` は `Company` モデルの `id` と関連付けられていることを示すために、`references` を使っています。

```js
company_id: {
  type: DataTypes.INTEGER,
  allowNull: false,
  references: {
    model: Company,
    key: 'id',
  },
},
```

### リレーションの定義

それぞれのモデルをインポートして、リレーションを定義します。

::diff{file="src/models/index.js"}

### エンドポイントの修正

`src/routes/companies.js` で、リレーションを定義したCompanyをインポートする。

```js
import { Company } from '../models/index.js'
```

実行時に teams を含めて取得するように修正します。

```js
router.get('/:id', async (req, res) => {
  const id = req.params.id
  const company = await Company.findByPk(id, { include: 'teams' })

  if (!company) {
    return res.status(404).json({ message: 'Not Found' })
  }

  res.json(company)
})
```

- `include: 'teams'` で、`hasMany` に付けた名前（`as: 'teams'`）の部署も一緒に取り出します
- Sequelize は `LEFT OUTER JOIN` の SQL を作るので、部署の無い会社も `"teams":[]` として取り出せます。前の節で SQL を書いて組み立てた形を、1 行で作れます

`http://localhost:3000/companies/1` にアクセスして、データが取得できることを確認します。

## 追加課題

- 部署の作成、取得、更新、削除のエンドポイントを、`src/routes/teams.js` のルーターに作成してください。
- 従業員の作成、取得、更新、削除のエンドポイントを、`src/routes/employees.js` のルーターに作成してください（`Employee` モデルも作ります）。

## まとめ

この章でははじめにSQLを使ってWebAPIからデータベースにアクセスしました。

次にORMを使ってデータベースにアクセスする方法を学びました。

それぞれで同じものを実装しようとしたときにコード量が異なることがわかります。

また、ORMの場合は事前準備が必要でした。このことから実現したい目的に応じて使い分けることが重要であることがわかります。

[クライアントと Web API の連携](../../03-cooperation/01-overview/LECTURE.md) の章では、この章の Express（ルーティング）と Sequelize（データベース）を組み合わせた Web API を作り、React のクライアントから呼び出します。

## この節を終えたときのディレクトリ

::tree

:::download
[この節を終えたときのファイル](./project.zip)
:::
