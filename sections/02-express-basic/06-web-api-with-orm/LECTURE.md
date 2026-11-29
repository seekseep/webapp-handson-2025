---
docs: true
title: ORMの利用
---

# ORMの利用

![ORMの利用](./images/00-thumbnail.svg)

:::warning
これは Express と Sequelize を使った Web API のサンプルコードです。
HonoとPrismaのものには随時書き換えていきます。
:::

前の節を終えていない人は、ここから始められます。

:::download
[この節を始めるときのファイル](./start.zip)
:::

## ORM

ORM (Object-Relational Mapping) は、オブジェクトとリレーショナルデータベースのデータをマッピングするためのツールです。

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

::diff{file="sequelize.js"}

### モデルの作成

`models` ディレクトリを作成して、`Company.js` を作成します。

::diff{file="models/Company.js"}

## 会社の一覧の取得

会社の一覧をSequlizeを使って取得するエンドポイントを作成します。

```js
import Company from './models/Company.js';
```

```js
app.get('/companies', async (req, res) => {
  const db = new sqlite.Database('./database.sqlite');

  const companies = []

  await new Promise((resolve, reject) => {
    db.serialize(() => {
      db.all('SELECT * FROM company', (err, rows) => {
        if (err) {
          reject(err);
        } else {
          for (const row of rows) {
            companies.push({
              id: row.id,
              name: row.name,
              address: row.address
            })
          }
        }
        resolve();
      })
    })
  })

  db.close();

  res.json(companies)
})
```

を次のように書き換えます

```js
app.get('/companies', async (req, res) => {
  const companies = await Company.findAll();
  res.json(companies);
})
```

`http://localhost:3000/companies` にアクセスして、データが取得できることを確認します。

## 会社の取得

一度会社だけの取得として書き換えます。

```js
app.get('/companies/:id', async (req, res) => {
  const db = new sqlite.Database('./database.sqlite');

  const id = req.params.id;

  let company = null;

  await new Promise((resolve, reject) => {
    db.serialize(() => {
      db.get('SELECT * FROM company WHERE id = ?', [id], (err, row) => {
        if (err) {
          reject(err);
        } else {
          company = {
            id: row.id,
            name: row.name,
            address: row.address
          }
        }
        resolve();
      })
    })
  })

  db.close();

  if (company) {
    res.json(company)
  } else {
    res.status(404).json({ message: "Not Found" })
  }
})

```

このコードは次のようなコードに書き換わります。

```js
app.get('/companies/:id', async (req, res) => {
  const id = req.params.id;
  const company = await Company.findByPk(id);

  if (company) {
    res.json(company);
  } else {
    res.status(404).json({ message: "Not Found" });
  }
})
```

`http://localhost:3000/companies/1` にアクセスして、データが取得できることを確認します。

## 会社の作成

会社の作成をSequlizeを使って書き換えます。

```js
app.post('/companies', express.json(), async (req, res) => {
  const db = new sqlite.Database('./database.sqlite');

  const name = req.body.name;
  const address = req.body.address;

  let id = null;

  await new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run('INSERT INTO company (name, address) VALUES (?, ?)', [name, address], function(err) {
        if (err) {
          reject(err);
        } else {
          id = this.lastID;
        }
        resolve();
      })
    })
  })

  db.close();

  res.json({ id })
})
```

を次のように書き換えます。

```js
app.post('/companies', express.json(), async (req, res) => {
  const name = req.body.name;
  const address = req.body.address;

  const company = await Company.create({ name, address });

  res.json({ id: company.id });
})
```

`http://localhost:3000/companies` にPOSTリクエストを送信して、データが追加されることを確認します。

## 会社の更新

会社の更新をSequlizeを使って書き換えます。

```js
app.put('/companies/:id', express.json(), async (req, res) => {
  const db = new sqlite.Database('./database.sqlite');

  const id = req.params.id;
  const name = req.body.name;
  const address = req.body.address;

  let result = null;

  await new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run('UPDATE company SET name = ?, address = ? WHERE id = ?', [name, address, id], function(err) {
        if (err) {
          reject(err);
        } else {
          result = this.changes;
        }
        resolve();
      })
    })
  })

  db.close();

  if (result === 1) {
    res.json({ id })
  } else {
    res.status(404).json({ message: "Not Found" })
  }
})
```

を次のように書き換えます。

```js
app.put('/companies/:id', express.json(), async (req, res) => {
  const id = req.params.id;
  const name = req.body.name;
  const address = req.body.address;

  const result = await Company.update({ name, address }, { where: { id } });

  if (result[0] === 1) {
    res.json({ id });
  } else {
    res.status(404).json({ message: "Not Found" });
  }
})
```

## 会社の削除

会社の削除をSequlizeを使って書き換えます。

```js
app.delete('/companies/:id', async (req, res) => {
  const db = new sqlite.Database('./database.sqlite');

  const id = req.params.id;

  let result = null;

  await new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run('DELETE FROM company WHERE id = ?', [id], function(err) {
        if (err) {
          reject(err);
        } else {
          result = this.changes;
        }
        resolve();
      })
    })
  })

  db.close();

  if (result === 1) {
    res.json({ id })
  } else {
    res.status(404).json({ message: "Not Found" })
  }
})
```

を次のように書き換えます。

```js
app.delete('/companies/:id', async (req, res) => {
  const id = req.params.id;

  const result = await Company.destroy({ where: { id } });

  if (result === 1) {
    res.json({ id });
  } else {
    res.status(404).json({ message: "Not Found" });
  }
})
```

## 現在のコードの確認

ライブラリを導入してコードが簡潔になりました。

```js
import express from 'express';
import cors from 'cors';
import Company from './models/Company.js';

const app = express();

app.use(cors());

app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.get('/companies', async (req, res) => {
  const companies = await Company.findAll();
  res.json(companies);
})

app.get('/companies/:id', async (req, res) => {
  const id = req.params.id;
  const company = await Company.findByPk(id);

  if (company) {
    res.json(company);
  } else {
    res.status(404).json({ message: "Not Found" });
  }
})

app.post('/companies', express.json(), async (req, res) => {
  const name = req.body.name;
  const address = req.body.address;

  const company = await Company.create({ name, address });

  res.json({ id: company.id });
})

app.put('/companies/:id', express.json(), async (req, res) => {
  const id = req.params.id;
  const name = req.body.name;
  const address = req.body.address;

  const result = await Company.update({ name, address }, { where: { id } });

  if (result[0] === 1) {
    res.json({ id });
  } else {
    res.status(404).json({ message: "Not Found" });
  }
})

app.delete('/companies/:id', async (req, res) => {
  const id = req.params.id;

  const result = await Company.destroy({ where: { id } });

  if (result === 1) {
    res.json({ id });
  } else {
    res.status(404).json({ message: "Not Found" });
  }
})

app.listen(3000, () => {
  console.log("Server is running on http://localhost:3000");
})

```

## 参照したデータの取り方

会社を取得する時に、部署の情報も取得するようにします。

### Team モデルの作成

::diff{file="models/Team.js"}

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

::diff{file="models/index.js"}

### エンドポイントの修正

リレーションを定義したCompnayをインポートする。

```js
import { Company } from './models/index.js';
```

実行時に teams を含めて取得するように修正します。

```js
app.get('/companies/:id', async (req, res) => {
  const id = req.params.id;
  const company = await Company.findByPk(id, { include: 'teams' });

  if (company) {
    res.json(company);
  } else {
    res.status(404).json({ message: "Not Found" });
  }
})
```

`http://localhost:3000/companies/1` にアクセスして、データが取得できることを確認します。

## 追加課題

- 部署の作成、取得、更新、削除のエンドポイントを作成してください。
- 従業員の作成、取得、更新、削除のエンドポイントを作成してください。
- ここまでできたコードを読みやすいようにファイル分割してください。

## まとめ

この章でははじめにSQLを使ってWebAPIからデータベースにアクセスしました。

次にORMを使ってデータベースにアクセスする方法を学びました。

それぞれで同じものを実装しようとしたときにコード量が異なることがわかります。

また、ORMの場合は事前準備が必要でした。このことから実現したい目的に応じて使い分けることが重要であることがわかります。

[クライアントと Web API の連携](../../03-cooperation/01-overview/LECTURE.md) の章では、この章の Hono（ルーティング）と Sequelize（データベース）を組み合わせた Web API を作り、React のクライアントから呼び出します。

## この節を終えたときのディレクトリ

::tree

:::download
[この節を終えたときのファイル](./project.zip)
:::
